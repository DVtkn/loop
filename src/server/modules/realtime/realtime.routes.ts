import { Router } from "express";
import { validateBody } from "../../shared/middleware/validation.ts";
import { requireAuth, AuthenticatedRequest } from "../../shared/middleware/auth.middleware.ts";
import { isUserAuthorizedForCouple } from "../../shared/middleware/requirePairOwnership.ts";
import { touchEventSchema } from "../../shared/validators/touch.validator.ts";
import {
  sendQuickTouch,
  getUserTouches,
  registerSSEClient,
  removeSSEClient,
  handleHeartbeat,
  getEventsPoll,
} from "./realtime.service.ts";
import { findUserByLogin } from "../../services/storageService.ts";
import { getVapidPublicKey, savePushSubscription, sendPushToUser } from "../../services/pushService.ts";
import { logger } from "../../shared/utils/logger.ts";

export const realtimeRouter = Router();

// Heartbeat endpoint for Vercel Serverless (client pings every 25-30s)
realtimeRouter.post("/heartbeat", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const login = req.user?.login;
    if (!login) {
      return res.status(400).json({ error: "Не указан логин" });
    }
    const result = await handleHeartbeat(login);
    return res.json(result);
  } catch (err) {
    logger.error("Ошибка обработки heartbeat", err);
    return res.status(500).json({ error: "Ошибка heartbeat" });
  }
});

// Smart Polling endpoint for Vercel Serverless (client polls every 2-3s in active tab)
realtimeRouter.get("/events-poll", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const login = (req.user?.login || "") as string;
    if (!login) {
      return res.status(400).json({ error: "Не указан логин" });
    }
    const requestedCoupleId = typeof req.query?.coupleId === "string" ? req.query.coupleId.trim() : undefined;
    if (requestedCoupleId && !(await isUserAuthorizedForCouple(requestedCoupleId, login))) {
      logger.security("Отказ в доступе (IDOR: events-poll coupleId)", {
        userLogin: login,
        coupleId: requestedCoupleId,
        ip: req.ip,
      });
      return res.status(403).json({ error: "Нет доступа" });
    }
    const result = await getEventsPoll({
      login,
      coupleId: requestedCoupleId,
      lastEventId: req.query?.lastEventId as string,
      since: req.query?.since as string,
    });
    return res.json(result);
  } catch (err) {
    logger.error("Ошибка опроса событий events-poll", err);
    return res.status(500).json({ error: "Ошибка опроса событий" });
  }
});

// Endpoint for sending a quick touch action to partner (supports both /touch and /touches)
realtimeRouter.post(["/touch", "/touches"], requireAuth, validateBody(touchEventSchema), async (req: AuthenticatedRequest, res) => {
  try {
    const authLogin = String(req.user?.login || "").toLowerCase().trim().replace(/^@/, "");
    if (!authLogin) {
      return res.status(401).json({ error: "Необходима авторизация" });
    }

    const providedSender = String(req.body.senderLogin || "").toLowerCase().trim().replace(/^@/, "");
    if (providedSender && providedSender !== authLogin) {
      logger.security("Отказ в доступе (спуфинг senderLogin в /touch)", {
        userLogin: authLogin,
        providedSender,
        ip: req.ip,
      });
      return res.status(403).json({ error: "Нельзя отправлять касания от чужого имени" });
    }

    const targetLogin = String(req.body.targetLogin || "").toLowerCase().trim().replace(/^@/, "");
    const currentUser = await findUserByLogin(authLogin);
    const actualPartner = currentUser?.partnerLogin
      ? String(currentUser.partnerLogin).toLowerCase().trim().replace(/^@/, "")
      : null;

    if (!actualPartner || targetLogin !== actualPartner) {
      logger.security("Отказ в доступе (IDOR: отправка касания постороннему пользователю)", {
        userLogin: authLogin,
        targetLogin,
        actualPartner,
        ip: req.ip,
      });
      return res.status(403).json({ error: "Касания можно отправлять только вашему текущему партнёру" });
    }

    const result = await sendQuickTouch({
      ...req.body,
      senderLogin: authLogin,
      targetLogin,
    });
    return res.json(result);
  } catch (err) {
    logger.error("Ошибка отправки быстрого касания", err);
    return res.status(500).json({ error: "Ошибка отправки касания" });
  }
});

// Endpoint for fetching recent touches for a user (polling fallback)
realtimeRouter.get("/touches/:login", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const paramLogin = String(req.params.login || "").toLowerCase().replace(/^@/, "");
    if (!req.user?.login || paramLogin !== req.user.login) {
      return res.status(403).json({ error: "Нет доступа" });
    }
    const touches = await getUserTouches(paramLogin);
    return res.json({ touches });
  } catch (err) {
    logger.error("Ошибка загрузки касаний", err);
    return res.status(500).json({ error: "Ошибка загрузки касаний" });
  }
});

// Server-Sent Events (SSE) stream for instant real-time delivery (<50ms)
realtimeRouter.get("/events-stream/:login", requireAuth, (req: AuthenticatedRequest, res) => {
  const login = String(req.params.login || "").toLowerCase().replace(/^@/, "");
  if (!req.user?.login || login !== req.user.login) {
    res.status(403).json({ error: "Нет доступа" });
    return;
  }

  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    "Connection": "keep-alive",
    "X-Accel-Buffering": "no",
  });

  res.write(": connected\n\n");
  registerSSEClient(login, res);

  const heartbeat = setInterval(() => {
    try {
      res.write(": heartbeat\n\n");
    } catch {
      clearInterval(heartbeat);
    }
  }, 20000);

  req.on("close", () => {
    clearInterval(heartbeat);
    removeSSEClient(login, res);
  });
});

export const pushRouter = Router();

pushRouter.get("/vapid-public-key", (_req, res) => {
  return res.json({ publicKey: getVapidPublicKey() });
});

pushRouter.post("/subscribe", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { subscription, coupleId } = req.body;
    const userLogin = req.user?.login;
    if (!userLogin) {
      return res.status(401).json({ error: "Неавторизован" });
    }
    let validatedCoupleId: string | null = null;
    if (coupleId) {
      const cleanCoupleId = String(coupleId).trim();
      if (!(await isUserAuthorizedForCouple(cleanCoupleId, userLogin))) {
        return res.status(403).json({ error: "Нет доступа к указанной паре" });
      }
      validatedCoupleId = cleanCoupleId;
    }
    if (subscription) {
      await savePushSubscription({
        userLogin,
        coupleId: validatedCoupleId,
        subscription,
      });
    }
    return res.json({ status: "subscribed" });
  } catch (err: unknown) {
    logger.warn("Ошибка сохранения push-подписки:", undefined, err);
    return res.status(500).json({ error: "Не удалось сохранить подписку" });
  }
});

pushRouter.post("/send-test", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const userLogin = req.user?.login;
    if (!userLogin) {
      return res.status(401).json({ error: "Неавторизован" });
    }
    const { title, body } = req.body;
    const notificationTitle = title || "Loop • Внимание партнёра";
    const notificationBody = body || "Тестовое push-уведомление успешно доставлено.";

    const sentCount = await sendPushToUser(userLogin, {
      title: notificationTitle,
      body: notificationBody,
      icon: "/icon.svg",
      tag: "test-push",
      url: "/",
    });

    return res.json({
      status: "dispatched",
      title: notificationTitle,
      body: notificationBody,
      sentCount,
    });
  } catch (err: unknown) {
    logger.error("Ошибка тестовой отправки пуша:", err);
    return res.status(500).json({ error: "Ошибка отправки push-уведомления" });
  }
});

