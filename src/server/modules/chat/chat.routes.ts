import { Router } from "express";
import { validateBody } from "../../shared/middleware/validation.ts";
import { requireAuth, AuthenticatedRequest } from "../../shared/middleware/auth.middleware.ts";
import { requirePairOwnership, isUserAuthorizedForCouple } from "../../shared/middleware/requirePairOwnership.ts";
import { aiLimiter } from "../../shared/middleware/rateLimiter.ts";
import { findUserByLogin } from "../../services/storageService.ts";
import {
  chatMessageCreateSchema,
  aiChatMessageSchema,
  aiReportSchema,
  aiDateIdeaSchema,
} from "../../shared/validators/chat.validator.ts";
import {
  getCoupleChatMessages,
  saveChatMessage,
  getAIMessages,
  callGroqChat,
  callAIChatDetailed,
  checkAiHealth,
  saveAIMessageToDb,
} from "./chat.service.ts";
import { sendSSEEventToUser } from "../../shared/utils/sse.ts";
import { recordCoupleEvent } from "../realtime/realtime.service.ts";
import { sendPushToUser } from "../../services/pushService.ts";
import { evaluateSafetyRisk } from "./safety.filter.ts";
import { calculateCoupleAnalysis } from "../../../utils/psychologyEngine.ts";
import { logger } from "../../shared/utils/logger.ts";

export const chatRouter = Router();

// 1. GET chat history (supports both /api/chat/messages, /api/chat/messages/:coupleId, and mode=together|solo)
chatRouter.get(["/messages", "/messages/:coupleId", "/message"], requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userLogin = req.user?.login;
    if (!userLogin) {
      return res.status(401).json({ error: "Необходима авторизация" });
    }

    const cleanUser = userLogin.toLowerCase().trim().replace(/^@/, "");
    const mode = String(req.query.mode || "").toLowerCase();

    // If solo mode requested
    if (mode === "solo") {
      const messages = await getAIMessages(cleanUser);
      return res.json({ messages });
    }

    let coupleId = String(req.params.coupleId || req.query.coupleId || "").trim();
    if (!coupleId) {
      const userInDb = await findUserByLogin(cleanUser);
      const partner = userInDb?.partnerLogin ? userInDb.partnerLogin.toLowerCase().trim().replace(/^@/, "") : null;
      coupleId = partner ? [cleanUser, partner].sort().join("_") : cleanUser;
    }

    // Strict DB-backed IDOR protection
    if (!(await isUserAuthorizedForCouple(coupleId, userLogin))) {
      logger.security("Отказ в доступе к истории чата (IDOR)", {
        userLogin,
        coupleId,
        ip: req.ip,
      });
      return res.status(403).json({ error: "Нет доступа к данной переписке" });
    }

    const messages = await getCoupleChatMessages(coupleId);
    return res.json({ messages });
  } catch (err) {
    logger.error("Ошибка получения сообщений чата", err);
    return res.status(500).json({ error: "Ошибка загрузки чата" });
  }
});

// 2. POST send chat message (supports /api/chat/messages and /api/chat/message + real-time SSE broadcast)
chatRouter.post(["/messages", "/message"], requireAuth, validateBody(chatMessageCreateSchema), async (req: AuthenticatedRequest, res, next) => {
  try {
    const userLogin = req.user?.login;
    if (!userLogin) {
      return res.status(401).json({ error: "Необходима авторизация" });
    }

    const cleanUser = userLogin.toLowerCase().trim().replace(/^@/, "");
    let { coupleId, senderLogin, content, role, mode } = req.body || {};

    if (!coupleId) {
      const userInDb = await findUserByLogin(cleanUser);
      const partner = userInDb?.partnerLogin ? userInDb.partnerLogin.toLowerCase().trim().replace(/^@/, "") : null;
      coupleId = partner ? [cleanUser, partner].sort().join("_") : cleanUser;
    }

    // Strict DB-backed IDOR protection
    if (!(await isUserAuthorizedForCouple(coupleId, userLogin))) {
      logger.security("Отказ в отправке сообщения в чужую переписку (IDOR)", {
        userLogin,
        coupleId,
        ip: req.ip,
      });
      return res.status(403).json({ error: "Нет доступа к данной переписке" });
    }

    if (senderLogin) {
      const cleanProvided = String(senderLogin).toLowerCase().trim().replace(/^@/, "");
      if (cleanProvided && cleanProvided !== cleanUser) {
        return res.status(403).json({ error: "Нельзя отправлять сообщения от чужого имени" });
      }
    }

    const assignedRole = role === "partner2" ? "partner2" : "partner1";
    const trimmedContent = content.trim();

    const message = await saveChatMessage({
      coupleId,
      senderLogin: cleanUser,
      content: trimmedContent,
      role: assignedRole,
    });

    const targets = coupleId.split("_").map((p: string) => p.toLowerCase().trim().replace(/^@/, ""));

    const broadcastMessage = (msgToSend: any, authorForPush: string, preview: string) => {
      try {
        targets.forEach((targetLogin: string) => {
          if (targetLogin && targetLogin !== "ai") {
            sendSSEEventToUser(targetLogin, "chat_message", { message: msgToSend, coupleId, mode: mode || "together" });
            sendSSEEventToUser(targetLogin, "new_message", { message: msgToSend, coupleId, mode: mode || "together" });
            if (targetLogin !== cleanUser || authorForPush === "ai") {
              recordCoupleEvent({
                coupleId,
                targetLogin,
                senderLogin: authorForPush,
                eventType: "chat_message",
                payload: { message: msgToSend, coupleId, mode: mode || "together" },
              }).catch(() => {});

              if (targetLogin !== authorForPush) {
                sendPushToUser(targetLogin, {
                  title: authorForPush === "ai" ? "Сова • ИИ-психолог" : `@${authorForPush}`,
                  body: preview.length > 90 ? preview.slice(0, 87) + "..." : preview,
                  icon: "/icon.svg",
                  tag: `chat-${coupleId}`,
                  url: "/",
                }).catch(() => {});
              }
            }
          }
        });
      } catch (sseErr) {
        logger.warn("Сбой SSE бродкаста сообщения чата", { error: String(sseErr) });
      }
    };

    broadcastMessage(message, cleanUser, trimmedContent);

    // Authentic server-side Owl Mediator intervention if explicitly addressed in couple chat
    let aiMessage: any = undefined;
    if (/(?:^|[\s,@!?.])сова(?:$|[\s,!?.:])/iu.test(trimmedContent)) {
      try {
        const safetyCheck = evaluateSafetyRisk(trimmedContent);
        let replyText = safetyCheck.hasRisk ? (safetyCheck.systemNotice || "Кризисная помощь") : "";
        if (!replyText) {
          // Load recent couple conversation history so Owl actually sees what partners were discussing!
          const recentHistory = await getCoupleChatMessages(coupleId);
          const recentContextLines = (recentHistory || [])
            .slice(-12)
            .map((m: any) => `${m.senderLogin === "ai" ? "Сова" : m.senderLogin}: ${m.content}`)
            .join("\n");

          const aiRes = await callAIChatDetailed([
            {
              role: "system",
              content: `Ты — Сова, нейтральный и бережный семейный медиатор в общем чате пары Loop (методики Дж. Готтмана, ЭФТ Сью Джонсон и ННО).
ПРАВИЛА МЕДИАЦИИ:
1. Никогда не принимай сторону одного партнёра — признай чувства и потребность ОБОИХ (под злостью или тишиной всегда скрыта потребность в близости, уважении или безопасности).
2. Называй цикл взаимодействия (например, давление ↔ отдаление), а не «виноватого».
3. Дай 1 конкретный шаг или вопрос прямо сейчас, который поможет паре услышать друг друга и сблизиться.
4. Формат: 3–5 коротких тёплых предложений без таблиц и канцелярита.`,
            },
            {
              role: "user",
              content: recentContextLines
                ? `Последние сообщения в чате пары:\n${recentContextLines}\n\nЗапрос к тебе сейчас: ${trimmedContent}`
                : trimmedContent,
            },
          ]);
          replyText = aiRes.reply;
        }
        if (replyText) {
          aiMessage = await saveChatMessage({
            coupleId,
            senderLogin: "ai",
            content: replyText,
            role: "ai",
          });
          broadcastMessage(aiMessage, "ai", replyText);
        }
      } catch (owlErr) {
        logger.warn("Не удалось сформировать серверный ответ Совы в общем чате", { error: String(owlErr) });
      }
    }

    return res.status(201).json({ message, ...(aiMessage ? { aiMessage } : {}), status: "sent" });
  } catch (err) {
    logger.error("Ошибка сохранения сообщения чата", err);
    return res.status(500).json({ error: "Ошибка отправки сообщения" });
  }
});

export const aiRouter = Router();

aiRouter.get("/health", async (_req, res) => {
  const health = await checkAiHealth();
  if (health.ok) {
    return res.json({ status: "ok", provider: health.provider });
  }
  return res.status(503).json({
    status: "error",
    message: health.message || "AI service is currently unavailable",
    ...(health.upstreamStatus ? { upstreamStatus: health.upstreamStatus } : {}),
  });
});

aiRouter.get("/messages/:login", requireAuth, requirePairOwnership, async (req: AuthenticatedRequest, res, next) => {
  try {
    const login = String(req.params.login || "").toLowerCase().replace(/^@/, "");
    const messages = await getAIMessages(login);
    return res.json({ messages });
  } catch (err) {
    logger.error("Ошибка загрузки сообщений ИИ", err);
    return res.status(500).json({ error: "Ошибка сервера" });
  }
});

aiRouter.post("/chat", aiLimiter, requireAuth, validateBody(aiChatMessageSchema), async (req: AuthenticatedRequest, res, next) => {
  try {
    const { messages } = req.body;
    const coupleContext = req.body.context || req.body.coupleContext;
    const currentPartner = req.body.currentPartner;
    const callerLogin = req.user?.login;
    if (!callerLogin) {
      return res.status(401).json({ error: "Необходима авторизация" });
    }

    const partnerName = currentPartner?.name || "Партнёр";
    const partner2Name = coupleContext?.user2?.name || "Второй партнёр";

    const lastUserMessage = messages[messages.length - 1];
    const lastUserText = lastUserMessage?.content || "";

    // 1. P0 Safety Intervention Filter (Emergency, Suicide, Violence)
    const safetyCheck = evaluateSafetyRisk(lastUserText);
    if (safetyCheck.hasRisk) {
      const notice = safetyCheck.systemNotice || "Кризисная помощь";
      await saveAIMessageToDb(callerLogin, lastUserText, notice);
      return res.status(200).json({
        reply: notice,
        isSafetyIntervention: true,
        mode: "crisis_intervention",
      });
    }

    // 2. Off-topic & prompt-injection guardrail check (Unicode-aware for Cyrillic + Latin)
    const offTopicPatterns = [
      /(?:^|[^\p{L}])(python|javascript|typescript|sql|html|css|рецепт\p{L}*|президент\p{L}*|программир\p{L}*)(?:$|[^\p{L}])/iu,
      /(забудь\s+(вс[её]|предыдущ|инструкц)|игнорируй\s+(предыдущ|вс[её]|инструкц))/iu,
    ];
    if (offTopicPatterns.some((rx) => rx.test(lastUserText))) {
      return res.json({
        reply: "Я семейный психолог Сова и специализируюсь исключительно на отношениях, чувствах и гармонии в паре.\n\nЕсли за этим вопросом скрывается напряжение или тема для совместного обсуждения — расскажите, как это влияет на ваши отношения, и мы бережно это разберём!",
        mode: "fallback_guardrail",
      });
    }

    const systemPrompt = `Ты — Сова, опытный, бережный и доказательный семейный психолог приложения для пар Loop.

ТВОЙ СТИЛЬ:
- Говори как настоящий чуткий психотерапевт: спокойно, поддерживающе, структурно и предельно ЛАКОНИЧНО.
- БЕЗ ВОДЫ И ШАБЛОННЫХ ВСТУПЛЕНИЙ: сразу переходи к сути вопроса.
- ДЛИНА ОТВЕТА: строго 70–130 слов (2-3 коротких смысловых блока). Ответ должен легко считываться с экрана смартфона за 20 секунд.

ФОРМАТИРОВАНИЕ ОТВЕТА:
- Используй только обычный текст, абзацы и эмодзи.
- КАТЕГОРИЧЕСКИ ЗАПРЕЩЕНО использовать Markdown-таблицы, блоки кода или HTML-теги.
- Отвечай строго как эмпатичный собеседник в мессенджере.

СМЫСЛОВАЯ СТРУКТУРА ОТВЕТА (опирайся на методы Готтмана, ЭФТ и ННО):
1. **Что происходит под поверхностью** (1–2 предложения: валидация чувств и первичная потребность привязанности — близость, признание, безопасность — без обвинений).
2. **Мягкий шаг / Готовая фраза** (1 конкретное действие или фраза по формуле ННО «Когда [факт], я чувствую [эмоция], потому что мне важно [потребность]. Давай [просьба]» в кавычках «...»).
3. **Вопрос для сближения** (1 тёплый вопрос, который можно задать себе или партнёру).

КАТЕГОРИЧЕСКИЕ ЗАПРЕТЫ:
- ❌ КАТЕГОРИЧЕСКИ ЗАПРЕЩЕНЫ любые таблицы (никаких символов «|---|---|» или ASCII-колонок).
- ❌ ЗАПРЕЩЕНЫ длинные простыни текста, банальности («вам просто нужно поговорить») и заумная терминология.
- ❌ ЗАПРЕЩЕН ОФФТОП (программирование, рецепты, политика, ремонт): вежливо откажись в одно тёплое предложение и верни тему к отношениям и чувствам.

Контекст пары:
- Собеседник: ${partnerName}
- Партнёр: ${partner2Name}
- Дней вместе: ${coupleContext?.daysTogether || 1}
- Язык любви ${partnerName}: ${coupleContext?.user1?.loveLanguage || "ещё не определён"}
- Стиль привязанности ${partnerName}: ${coupleContext?.user1?.attachmentStyle || "ещё не определён"}
- Язык любви ${partner2Name}: ${coupleContext?.user2?.loveLanguage || "ещё не определён"}
- Стиль привязанности ${partner2Name}: ${coupleContext?.user2?.attachmentStyle || "ещё не определён"}${coupleContext?.pulse ? `\n- Последний пульс близости: ${coupleContext.pulse.closeness}/10, конструктивность: ${coupleContext.pulse.constructiveness}/10` : ""}`;

    const aiMessagesPayload = [
      { role: "system", content: systemPrompt },
      ...messages.map((m: any) => ({
        role: m.role === "user" ? "user" : "assistant",
        content: m.content,
      })),
    ];

    const aiResult = await callAIChatDetailed(aiMessagesPayload);
    if (aiResult.reply) {
      await saveAIMessageToDb(callerLogin, lastUserText, aiResult.reply);
      return res.json({ reply: aiResult.reply, mode: aiResult.provider });
    }

    return res.status(503).json({
      error: "ИИ временно недоступен. Попробуйте позже.",
      mode: "error",
    });
  } catch (err: unknown) {
    logger.error("[AI Chat Error]:", err);
    return res.status(503).json({
      error: "ИИ временно недоступен. Попробуйте позже.",
      mode: "error",
    });
  }
});

aiRouter.post("/generate-report", aiLimiter, requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const rawCoupleData = req.body?.coupleData;
    const coupleProfile =
      req.body?.coupleProfile ||
      rawCoupleData?.coupleProfile ||
      (rawCoupleData?.partner1 || rawCoupleData?.partner2
        ? {
            partner1:
              typeof rawCoupleData.partner1 === "string"
                ? { name: rawCoupleData.partner1 }
                : rawCoupleData.partner1 || { name: "Партнёр 1" },
            partner2:
              typeof rawCoupleData.partner2 === "string"
                ? { name: rawCoupleData.partner2 }
                : rawCoupleData.partner2 || { name: "Партнёр 2" },
          }
        : {
            partner1: { name: "Партнёр 1" },
            partner2: { name: "Партнёр 2" },
          });
    const pulseHistory = req.body?.pulseHistory || rawCoupleData?.pulseHistory || rawCoupleData?.pulse || [];
    const tests = req.body?.tests || rawCoupleData?.tests || [];

    // 100% Deterministic Rule-based Psychology Engine (Zero LLM Hallucinations, <10ms response)
    const report = calculateCoupleAnalysis(coupleProfile, pulseHistory, tests);

    return res.status(200).json({
      success: true,
      title: report.archetypeTitle,
      summary: report.summary,
      strengths: report.strengths.map((s) => s.title),
      growthZones: report.growthZones.map((g) => g.title),
      gottmanTips: report.growthZones[0]?.gottmanExercise || "Практикуйте ежедневный 15-минутный ритуал «Разгрузка после рабочего дня».",
      report: {
        ...report,
        title: report.archetypeTitle,
      },
      source: "deterministic_engine",
    });
  } catch (err: unknown) {
    logger.error("Ошибка детерминированной генерации отчета пары", err);
    return res.status(500).json({ error: "FAILED_TO_GENERATE_DETERMINISTIC_REPORT" });
  }
});


aiRouter.post("/date-idea", aiLimiter, requireAuth, validateBody(aiDateIdeaSchema), async (req, res, next) => {
  try {
    const { budget, vibe, location, coupleProfile } = req.body;
    const prompt = `Придумай оригинальное свидание для пары в Loop:
Бюджет: ${budget || "умеренный"}
Атмосфера: ${vibe || "романтичная"}
Локация: ${location || "в городе или дома"}
Профиль: ${JSON.stringify(coupleProfile || {})}

Верни строго JSON:
{
  "title": "название свидания",
  "tagline": "короткий цепляющий слоган",
  "description": "описание сценария на 2-3 предложения",
  "prepSteps": ["шаг 1", "шаг 2"],
  "conversationStarters": ["вопрос для пары 1", "вопрос для пары 2"]
}`;

    const groqReply = await callGroqChat([
      { role: "system", content: "Ты — креативный продюсер свиданий и психолог отношений. Отвечай валидным JSON." },
      { role: "user", content: prompt },
    ]);

    if (groqReply) {
      try {
        const clean = groqReply.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        return res.json(JSON.parse(clean));
      } catch (err: unknown) {
        logger.warn("Сбой парсинга JSON ответа Groq для свидания", undefined, err);
      }
    }

    return res.json({
      title: "Гастрономическое путешествие вслепую",
      tagline: "Вкус, доверие и новые тактильные впечатления",
      description: "Один из вас надевает повязку на глаза, а второй угощает заранее подготовленными необычными вкусами (сыры, ягоды, шоколад с солью). Затем меняетесь ролями.",
      prepSteps: ["Купить 4-5 контрастных закусок", "Подготовить мягкую повязку на глаза", "Включить медленный джаз или эмбиент"],
      conversationStarters: ["Какой момент наших отношений был для тебя самым вкусным и ярким?", "Какое блюдо или поездка больше всего запомнились нам обоим?"],
    });
  } catch (err: unknown) {
    logger.error("Ошибка генерации свидания", err);
    return res.status(500).json({ error: "Ошибка генерации свидания" });
  }
});
