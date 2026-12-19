import { isTestSuiteAllowed } from "./shared/middleware/testSuiteGate.ts";
import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import { sql } from "drizzle-orm";

import { db, createPool, isSqlConfigured } from "./db/client";
import { users, pairRequests, coupleData, chatMessages, aiInsights, relationshipMetrics } from "./db/schema";
import { config } from "./core/config";
import { logger } from "./shared/utils/logger";
import { callGroqChat } from "./modules/chat/chat.service";
import { errorHandler } from "./shared/middleware/errorHandler";
import { errorLogLimiter } from "./shared/middleware/rateLimiter";
import { writeEmergencyFile } from "./services/storageService";

import { authRouter } from "./modules/auth/auth.routes";
import { pairingRouter } from "./modules/pairing/pairing.routes";
import { coupleRouter } from "./modules/couple-data/couple.routes";
import { petRouter } from "./modules/pet/pet.routes";
import { chatRouter, aiRouter } from "./modules/chat/chat.routes";
import { analyticsRouter } from "./modules/analytics/analytics.routes";
import { photoRouter } from "./modules/photos/photos.routes";
import { realtimeRouter, pushRouter } from "./modules/realtime/realtime.routes";
import { testsRouter } from "./modules/tests/tests.routes";

export { logger, callGroqChat };

const app = express();

// Database schema initialization & indexes creation
export async function initDatabase() {
  const isProd = process.env.NODE_ENV === "production";
  if (!isSqlConfigured()) {
    if (isProd) {
      logger.warn("ВНИМАНИЕ: DATABASE_URL не настроена в production (Vercel). Пожалуйста, добавьте переменную DATABASE_URL в Project Settings -> Environment Variables на Vercel.");
      return;
    }
    logger.info("Cloud SQL / PostgreSQL не настроен — используется резервное хранилище /data/db_store.json для dev-режима");
    return;
  }
  try {
    const pool = createPool();
    if (!pool) {
      logger.warn("Не удалось создать пул подключений к PostgreSQL.");
      return;
    }

    const statements = [
      `CREATE TABLE IF NOT EXISTS users (
        id text PRIMARY KEY,
        login text NOT NULL UNIQUE,
        password_hash text NOT NULL,
        name text NOT NULL,
        gender text,
        avatar_emoji text NOT NULL DEFAULT 'sparkles',
        partner_login text,
        invite_code text,
        invite_code_expires text,
        paired_at text,
        start_date text,
        city text,
        love_language text,
        attachment_style text,
        current_mood jsonb,
        last_active_at text,
        created_at text NOT NULL
      )`,
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS invite_code text`,
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS invite_code_expires text`,
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS paired_at text`,
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS start_date text`,
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS city text`,
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS love_language text`,
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS attachment_style text`,
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS current_mood jsonb`,
      `ALTER TABLE users ADD COLUMN IF NOT EXISTS last_active_at text`,
      `CREATE INDEX IF NOT EXISTS users_login_idx ON users(login)`,
      `CREATE INDEX IF NOT EXISTS users_partner_login_idx ON users(partner_login)`,
      `CREATE INDEX IF NOT EXISTS users_lower_login_idx ON users(LOWER(login))`,
      `CREATE INDEX IF NOT EXISTS users_lower_partner_idx ON users(LOWER(partner_login))`,
      `CREATE TABLE IF NOT EXISTS pair_requests (
        id text PRIMARY KEY,
        from_login text NOT NULL,
        from_name text NOT NULL DEFAULT '',
        from_avatar text NOT NULL DEFAULT 'sparkles',
        to_login text NOT NULL,
        status text NOT NULL DEFAULT 'PENDING',
        created_at text NOT NULL
      )`,
      `ALTER TABLE pair_requests ADD COLUMN IF NOT EXISTS from_name text NOT NULL DEFAULT ''`,
      `ALTER TABLE pair_requests ADD COLUMN IF NOT EXISTS from_avatar text NOT NULL DEFAULT 'sparkles'`,
      `CREATE INDEX IF NOT EXISTS pair_requests_from_to_idx ON pair_requests(from_login, to_login)`,
      `CREATE INDEX IF NOT EXISTS pair_requests_to_login_idx ON pair_requests(to_login)`,
      `CREATE INDEX IF NOT EXISTS pair_requests_status_idx ON pair_requests(status)`,
      `CREATE TABLE IF NOT EXISTS couple_data (
        id text PRIMARY KEY,
        data jsonb NOT NULL,
        last_updated_at text NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS couple_data_id_idx ON couple_data(id)`,
      `CREATE TABLE IF NOT EXISTS couples (
        id text PRIMARY KEY,
        user1_id text REFERENCES users(id) ON DELETE CASCADE,
        user2_id text REFERENCES users(id) ON DELETE CASCADE,
        status text NOT NULL DEFAULT 'active',
        xp_points integer NOT NULL DEFAULT 0,
        current_level integer NOT NULL DEFAULT 1,
        streak_days integer NOT NULL DEFAULT 0,
        start_date text,
        created_at timestamp with time zone NOT NULL DEFAULT now()
      )`,
      `CREATE TABLE IF NOT EXISTS chat_messages (
        id text PRIMARY KEY,
        couple_id text NOT NULL,
        sender_login text NOT NULL,
        role text NOT NULL,
        content text NOT NULL,
        is_read boolean DEFAULT false,
        created_at text NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS chat_messages_couple_created_idx ON chat_messages(couple_id, created_at)`,
      `CREATE INDEX IF NOT EXISTS chat_messages_sender_login_idx ON chat_messages(sender_login)`,
      `CREATE TABLE IF NOT EXISTS relationship_metrics (
        id text PRIMARY KEY,
        couple_id text NOT NULL,
        metric_date text NOT NULL,
        radar_scores jsonb NOT NULL,
        mood_average real,
        mood_entries_count integer DEFAULT 0,
        interaction_count integer DEFAULT 0,
        quiz_completed boolean DEFAULT false,
        streak_days integer DEFAULT 0,
        created_at text NOT NULL,
        CONSTRAINT relationship_metrics_couple_date_unq UNIQUE (couple_id, metric_date)
      )`,
      `CREATE TABLE IF NOT EXISTS ai_insights (
        id text PRIMARY KEY,
        couple_id text NOT NULL,
        type text NOT NULL,
        content jsonb NOT NULL,
        period_start text NOT NULL,
        period_end text NOT NULL,
        created_at text NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS ai_insights_couple_created_idx ON ai_insights(couple_id, created_at)`,
      `CREATE TABLE IF NOT EXISTS photos (
        id text PRIMARY KEY,
        couple_id text NOT NULL,
        uploader_login text NOT NULL REFERENCES users(login) ON DELETE CASCADE,
        image_bytes bytea NOT NULL,
        mime_type text NOT NULL,
        caption text,
        width integer,
        height integer,
        created_at timestamp with time zone NOT NULL DEFAULT now()
      )`,
      `CREATE INDEX IF NOT EXISTS photos_couple_id_idx ON photos(couple_id)`,
      `CREATE INDEX IF NOT EXISTS photos_created_at_idx ON photos(created_at)`,
      `CREATE TABLE IF NOT EXISTS date_events (
        id text PRIMARY KEY,
        couple_id text NOT NULL,
        title text NOT NULL,
        description text,
        location text,
        event_date text NOT NULL,
        status text NOT NULL DEFAULT 'planned',
        created_at timestamp with time zone NOT NULL DEFAULT now()
      )`,
      `CREATE INDEX IF NOT EXISTS date_events_couple_id_idx ON date_events(couple_id)`,
      `CREATE TABLE IF NOT EXISTS care_notes (
        id text PRIMARY KEY,
        couple_id text NOT NULL,
        author_login text NOT NULL,
        target_login text NOT NULL,
        content text NOT NULL,
        category text NOT NULL DEFAULT 'general',
        is_completed boolean NOT NULL DEFAULT false,
        created_at timestamp with time zone NOT NULL DEFAULT now()
      )`,
      `CREATE INDEX IF NOT EXISTS care_notes_couple_id_idx ON care_notes(couple_id)`,
      `CREATE TABLE IF NOT EXISTS time_capsules (
        id text PRIMARY KEY,
        couple_id text NOT NULL,
        author_login text NOT NULL,
        title text NOT NULL,
        content text NOT NULL,
        open_at text NOT NULL,
        is_opened boolean NOT NULL DEFAULT false,
        created_at timestamp with time zone NOT NULL DEFAULT now()
      )`,
      `CREATE INDEX IF NOT EXISTS time_capsules_couple_id_idx ON time_capsules(couple_id)`,
      `CREATE TABLE IF NOT EXISTS push_subscriptions (
        id text PRIMARY KEY,
        user_login text NOT NULL,
        couple_id text,
        subscription jsonb NOT NULL,
        created_at timestamp with time zone NOT NULL DEFAULT now()
      )`,
      `CREATE INDEX IF NOT EXISTS push_subscriptions_user_idx ON push_subscriptions(user_login)`,
      `CREATE TABLE IF NOT EXISTS couple_events (
        id text PRIMARY KEY,
        couple_id text NOT NULL,
        target_login text NOT NULL,
        sender_login text NOT NULL,
        event_type text NOT NULL,
        payload jsonb NOT NULL,
        created_at text NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS couple_events_target_idx ON couple_events(target_login, created_at)`,
      `CREATE INDEX IF NOT EXISTS couple_events_couple_idx ON couple_events(couple_id, created_at)`,
      `CREATE TABLE IF NOT EXISTS test_sessions (
        id text PRIMARY KEY,
        test_id text NOT NULL,
        couple_id text NOT NULL,
        test_class text NOT NULL DEFAULT 'couple',
        status text NOT NULL DEFAULT 'in_progress',
        completed_at timestamp with time zone,
        created_at timestamp with time zone NOT NULL DEFAULT now()
      )`,
      `CREATE INDEX IF NOT EXISTS test_sessions_couple_id_idx ON test_sessions(couple_id)`,
      `CREATE INDEX IF NOT EXISTS test_sessions_test_id_idx ON test_sessions(test_id)`,
      `CREATE INDEX IF NOT EXISTS test_sessions_status_idx ON test_sessions(status)`,
      `CREATE TABLE IF NOT EXISTS test_answers (
        id text PRIMARY KEY,
        session_id text NOT NULL,
        user_id text NOT NULL,
        question_id text NOT NULL,
        scale_id text,
        selected_value text NOT NULL,
        weight numeric(5, 2) NOT NULL DEFAULT 1.00,
        reaction_time_ms integer,
        toggle_count integer NOT NULL DEFAULT 0,
        target_type varchar(24) NOT NULL DEFAULT 'self',
        raw_payload jsonb,
        created_at timestamp with time zone NOT NULL DEFAULT now(),
        CONSTRAINT uniq_user_session_question UNIQUE (session_id, user_id, question_id)
      )`,
      `ALTER TABLE test_answers ALTER COLUMN selected_value TYPE text USING selected_value::text`,
      `CREATE INDEX IF NOT EXISTS test_answers_session_idx ON test_answers(session_id)`,
      `CREATE INDEX IF NOT EXISTS test_answers_user_idx ON test_answers(user_id)`,
      `ALTER TABLE test_answers ADD COLUMN IF NOT EXISTS scale_id text`,
      `ALTER TABLE test_answers ADD COLUMN IF NOT EXISTS reaction_time_ms integer`,
      `ALTER TABLE test_answers ADD COLUMN IF NOT EXISTS toggle_count integer NOT NULL DEFAULT 0`,
      `ALTER TABLE test_answers ADD COLUMN IF NOT EXISTS target_type varchar(24) NOT NULL DEFAULT 'self'`,
      `ALTER TABLE test_answers ADD COLUMN IF NOT EXISTS raw_payload jsonb`,
      `CREATE TABLE IF NOT EXISTS user_psych_profiles (
        user_id text PRIMARY KEY,
        couple_id text NOT NULL,
        session_id text NOT NULL,
        trait_scores jsonb,
        dominant_vectors jsonb,
        e_safety numeric(5, 2) NOT NULL DEFAULT 50.00,
        a_autonomy numeric(5, 2) NOT NULL DEFAULT 50.00,
        c_closeness numeric(5, 2) NOT NULL DEFAULT 50.00,
        r_repair numeric(5, 2) NOT NULL DEFAULT 50.00,
        v_future numeric(5, 2) NOT NULL DEFAULT 50.00,
        consistency_score numeric(5, 2),
        raw_responses jsonb,
        updated_at timestamp with time zone NOT NULL DEFAULT now()
      )`,
      `ALTER TABLE user_psych_profiles ADD COLUMN IF NOT EXISTS consistency_score numeric(5, 2)`,
      `ALTER TABLE user_psych_profiles ADD COLUMN IF NOT EXISTS trait_scores jsonb`,
      `ALTER TABLE user_psych_profiles ADD COLUMN IF NOT EXISTS dominant_vectors jsonb`,
      `CREATE TABLE IF NOT EXISTS couple_reports (
        id text PRIMARY KEY,
        session_id text NOT NULL,
        couple_id text NOT NULL UNIQUE,
        radar_trust numeric(5, 2) NOT NULL DEFAULT 50.00,
        radar_closeness numeric(5, 2) NOT NULL DEFAULT 50.00,
        radar_communication numeric(5, 2) NOT NULL DEFAULT 50.00,
        radar_intimacy numeric(5, 2) NOT NULL DEFAULT 50.00,
        radar_values numeric(5, 2) NOT NULL DEFAULT 50.00,
        radar_lifestyle numeric(5, 2) NOT NULL DEFAULT 50.00,
        radar_metrics jsonb,
        personality_types jsonb,
        archetype_title text NOT NULL,
        archetype_description text NOT NULL,
        lead_spheres jsonb NOT NULL,
        synergy_points jsonb,
        growth_zones jsonb,
        blind_spots jsonb,
        calculated_at timestamp with time zone NOT NULL DEFAULT now(),
        created_at timestamp with time zone NOT NULL DEFAULT now()
      )`,
      `ALTER TABLE couple_reports ADD COLUMN IF NOT EXISTS radar_trust numeric(5, 2)`,
      `ALTER TABLE couple_reports ADD COLUMN IF NOT EXISTS radar_closeness numeric(5, 2)`,
      `ALTER TABLE couple_reports ADD COLUMN IF NOT EXISTS radar_communication numeric(5, 2)`,
      `ALTER TABLE couple_reports ADD COLUMN IF NOT EXISTS radar_intimacy numeric(5, 2)`,
      `ALTER TABLE couple_reports ADD COLUMN IF NOT EXISTS radar_values numeric(5, 2)`,
      `ALTER TABLE couple_reports ADD COLUMN IF NOT EXISTS radar_lifestyle numeric(5, 2)`,
      `ALTER TABLE couple_reports ADD COLUMN IF NOT EXISTS radar_metrics jsonb`,
      `ALTER TABLE couple_reports ADD COLUMN IF NOT EXISTS personality_types jsonb`,
      `ALTER TABLE couple_reports ADD COLUMN IF NOT EXISTS archetype_title text`,
      `ALTER TABLE couple_reports ADD COLUMN IF NOT EXISTS archetype_description text`,
      `ALTER TABLE couple_reports ADD COLUMN IF NOT EXISTS lead_spheres jsonb`,
      `ALTER TABLE couple_reports ADD COLUMN IF NOT EXISTS synergy_points jsonb`,
      `ALTER TABLE couple_reports ADD COLUMN IF NOT EXISTS growth_zones jsonb`,
      `ALTER TABLE couple_reports ADD COLUMN IF NOT EXISTS blind_spots jsonb`,
      `ALTER TABLE couple_reports ADD COLUMN IF NOT EXISTS calculated_at timestamp with time zone DEFAULT now()`,
      `ALTER TABLE couple_reports ADD COLUMN IF NOT EXISTS created_at timestamp with time zone DEFAULT now()`,
      `CREATE TABLE IF NOT EXISTS test_drafts (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        test_id varchar(64) NOT NULL,
        current_question_index integer NOT NULL DEFAULT 0,
        answers jsonb NOT NULL,
        updated_at timestamp with time zone NOT NULL DEFAULT now()
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS user_test_draft_idx ON test_drafts(user_id, test_id)`,
      `CREATE TABLE IF NOT EXISTS couple_pets (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        couple_id text NOT NULL UNIQUE REFERENCES couples(id) ON DELETE CASCADE,
        pair_key varchar(120) NOT NULL UNIQUE,
        species varchar(20) NOT NULL DEFAULT 'dog',
        name varchar(50) NOT NULL DEFAULT 'Бусинка',
        name_status varchar(20) NOT NULL DEFAULT 'confirmed',
        name_proposed_by text REFERENCES users(id),
        is_onboarding_completed boolean NOT NULL DEFAULT false,
        hunger integer NOT NULL DEFAULT 85,
        joy integer NOT NULL DEFAULT 90,
        energy integer NOT NULL DEFAULT 65,
        cleanliness integer NOT NULL DEFAULT 80,
        mood varchar(20) NOT NULL DEFAULT 'happy',
        level integer NOT NULL DEFAULT 1,
        experience integer NOT NULL DEFAULT 0,
        weight_kg numeric(4, 2) NOT NULL DEFAULT 1.20,
        last_fed_at timestamp with time zone NOT NULL DEFAULT now(),
        last_played_at timestamp with time zone NOT NULL DEFAULT now(),
        last_rested_at timestamp with time zone NOT NULL DEFAULT now(),
        last_washed_at timestamp with time zone NOT NULL DEFAULT now(),
        last_interaction_at timestamp with time zone NOT NULL DEFAULT now(),
        last_action_by text REFERENCES users(id),
        created_at timestamp with time zone NOT NULL DEFAULT now(),
        updated_at timestamp with time zone NOT NULL DEFAULT now()
      )`,
      `CREATE INDEX IF NOT EXISTS couple_pets_created_idx ON couple_pets(created_at)`,
      `CREATE INDEX IF NOT EXISTS couple_pets_couple_id_idx ON couple_pets(couple_id)`,
      `CREATE INDEX IF NOT EXISTS couple_pets_pair_key_idx ON couple_pets(pair_key)`
    ];
    for (const stmt of statements) {
      try {
        await pool.query(stmt);
      } catch (stmtErr) {
        logger.debug("Init statement warning (continuing):", { error: String(stmtErr) });
      }
    }
    logger.info("Таблицы и индексы базы данных успешно проверены/созданы в PostgreSQL");
  } catch (err: unknown) {
    const errorObj = err instanceof Error ? { message: err.message, stack: err.stack } : err;
    if (isProd) {
      logger.error("Предупреждение инициализации таблиц PostgreSQL в production:", { error: errorObj });
    } else {
      logger.warn("Ошибка при проверке/создании таблиц PostgreSQL, переключаемся на аварийный режим:", { error: errorObj });
    }
  }
}

// Lazy/On-demand DB check for serverless
let dbInitPromise: Promise<void> | null = null;
export function ensureDatabaseInitialized(): Promise<void> {
  if (!dbInitPromise) {
    dbInitPromise = initDatabase().catch((err) => {
      dbInitPromise = null;
      logger.error("Database initialization error:", err);
    });
  }
  return dbInitPromise;
}

// Middleware: ensure DB is initialized before processing API requests (except health check)
app.use(async (req, res, next) => {
  const isHealthCheck = req.path === "/health" || req.path === "/api/health";
  if (!isHealthCheck && (req.path.startsWith("/api") || req.path.startsWith("/auth") || req.path.startsWith("/pair"))) {
    try {
      await ensureDatabaseInitialized();
    } catch (err) {
      logger.error("Database initialization check failed during request:", err);
      return res.status(503).json({
        error: "База данных временно недоступна. Пожалуйста, проверьте подключение DATABASE_URL в настройках Vercel.",
      });
    }
  }
  next();
});

// Trust proxy for secure headers behind proxies/Vercel/Cloud Run
app.set("trust proxy", 1);

// 1. SECURITY & MIDDLEWARE
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "'unsafe-inline'",
          ...(config.nodeEnv === "production" ? [] : ["'unsafe-eval'"]),
        ],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
        imgSrc: ["'self'", "data:", "blob:", "https://*"],
        connectSrc: ["'self'", "https://*", "wss://*"],
        frameAncestors: ["'self'", "https://*.google.com", "https://aistudio.google.com", "https://*.run.app"],
      },
    },
    xFrameOptions: false,
    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: false,
    crossOriginResourcePolicy: false,
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      try {
        const url = new URL(origin);
        const host = url.hostname;
        const isLocal = host === "localhost" || host === "127.0.0.1";
        if (isLocal && process.env.NODE_ENV !== "production") return callback(null, true);
        const extra = (process.env.ALLOWED_ORIGINS || "")
          .split(",")
          .map((o) => o.trim())
          .filter(Boolean)
          .map((o) => { try { return new URL(o).hostname; } catch { return ""; } })
          .filter(Boolean);
        const allowed = new Set([
          "loopza.vercel.app",
          "loop-vtkn1.vercel.app",
          "loop-git-main-vtkn1.vercel.app",
          ...extra,
        ]);
        if (allowed.has(host)) return callback(null, true);
        if (/^loop-[a-z0-9-]+-vtkn1\.vercel\.app$/.test(host)) return callback(null, true);
        if (host.endsWith(".run.app") || host === "aistudio.google.com" || host.endsWith(".aistudio.google.com")) {
          return callback(null, true);
        }
        return callback(null, false);
      } catch {
        return callback(null, false);
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// 2. OBSERVABILITY & MODULAR API ROUTER
const apiRouter = express.Router();

apiRouter.get("/health", async (req, res) => {
  const memory = process.memoryUsage();
  let dbStatus = "not_configured";
  let dbLatencyMs: number | null = null;
  let dbErrorDetail: any = null;

  if (isSqlConfigured() && db) {
    const start = Date.now();
    try {
      await db.execute(sql`SELECT 1`);
      dbLatencyMs = Date.now() - start;
      dbStatus = "connected";
    } catch (err: unknown) {
      dbStatus = "error";
      const errorObj = err instanceof Error ? { message: err.message, stack: err.stack } : String(err);
      logger.error("Health check DB ping failed:", { error: errorObj });
      dbErrorDetail = config.nodeEnv === "production" ? "database_connection_failed" : (err instanceof Error ? err.message : String(err));
    }
  }

  const isHealthy = dbStatus === "connected" || dbStatus === "not_configured";
  const statusCode = isHealthy ? 200 : 503;

  return res.status(statusCode).json({
    status: isHealthy ? "ok" : "degraded",
    environment: config.nodeEnv,
    version: "2.1.0",
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    database: {
      status: dbStatus,
      latencyMs: dbLatencyMs,
      error: dbErrorDetail,
    },
    system: {
      memoryRssMb: Math.round(memory.rss / 1024 / 1024),
      memoryHeapUsedMb: Math.round(memory.heapUsed / 1024 / 1024),
    },
  });
});

// Admin endpoint for tests / staging resets
apiRouter.post("/admin/clear-all-data", async (req, res) => {
  if (!isTestSuiteAllowed(req.headers["x-admin-secret"])) {
    return res.status(404).json({ error: "Not found" });
  }
  try {
    if (isSqlConfigured() && db) {
      try {
        await db.delete(chatMessages);
        await db.delete(coupleData);
        await db.delete(pairRequests);
        await db.delete(aiInsights);
        await db.delete(relationshipMetrics);
        await db.delete(users);
      } catch (err: unknown) {
        logger.warn("DB clear tables warning:", { error: String(err) });
      }
    }
    writeEmergencyFile({ users: {}, pairRequests: [], coupleData: {}, chatMessages: [], rateLimits: {}, photos: [] });
    return res.json({ ok: true });
  } catch (err: unknown) {
    logger.error("Failed to clear data:", err);
    return res.status(500).json({ error: "Failed to clear data" });
  }
});

// Client observability error logger (rate-limited, bounded payload, never writes to repo disk)
apiRouter.post("/log-error", errorLogLimiter, (req, res) => {
  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const sanitizeStr = (val: unknown, maxLen: number) =>
      typeof val === "string" ? val.slice(0, maxLen) : undefined;

    const clientError = {
      type: sanitizeStr(body.type, 40) || "client_error",
      message: sanitizeStr(body.message, 500) || "Unknown client error",
      filename: sanitizeStr(body.filename, 200),
      lineno: typeof body.lineno === "number" ? body.lineno : undefined,
      colno: typeof body.colno === "number" ? body.colno : undefined,
      stack: sanitizeStr(body.stack, 1500),
    };
    logger.warn("Client error reported:", { clientError, ip: req.ip });
  } catch (err: unknown) {
    logger.error("Failed to process client-error:", err);
  }
  return res.json({ ok: true });
});

// 3. MOUNT MODULAR SUB-ROUTERS
apiRouter.use("/auth", authRouter);
apiRouter.use("/pair", pairingRouter);
apiRouter.use("/couple", coupleRouter);
apiRouter.use("/pet", petRouter);
apiRouter.use("/couple", realtimeRouter);
apiRouter.use("/chat", chatRouter);
apiRouter.use("/ai", aiRouter);
apiRouter.use("/analytics", analyticsRouter);
apiRouter.use("/tests", testsRouter);
apiRouter.use("/photos", photoRouter);
apiRouter.use("/push", pushRouter);

// Universal mount: allows both /api/* and /* (handles Vercel rewrite prefix stripping)
app.use("/api", apiRouter);
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API route not found", code: "NOT_FOUND" });
});
app.use("/", apiRouter);

// Global Error Handler
app.use(errorHandler);

export { app };
export default app;
