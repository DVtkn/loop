var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/server/db/schema.ts
var schema_exports = {};
__export(schema_exports, {
  aiInsights: () => aiInsights,
  bytea: () => bytea,
  careNotes: () => careNotes,
  chatMessages: () => chatMessages,
  coupleData: () => coupleData,
  coupleEvents: () => coupleEvents,
  couplePets: () => couplePets,
  coupleReports: () => coupleReports,
  couples: () => couples,
  dateEvents: () => dateEvents,
  pairRequests: () => pairRequests,
  photos: () => photos,
  pushSubscriptions: () => pushSubscriptions,
  relationshipMetrics: () => relationshipMetrics,
  testAnswers: () => testAnswers,
  testDrafts: () => testDrafts,
  testSessions: () => testSessions,
  timeCapsules: () => timeCapsules,
  userPsychProfiles: () => userPsychProfiles,
  users: () => users
});
import { numeric, pgTable, text, timestamp, boolean, jsonb, integer, real, unique, index, customType, foreignKey, varchar, uniqueIndex, uuid } from "drizzle-orm/pg-core";
var bytea, users, pairRequests, coupleData, couples, testSessions, testAnswers, chatMessages, relationshipMetrics, aiInsights, photos, dateEvents, careNotes, timeCapsules, pushSubscriptions, coupleEvents, userPsychProfiles, coupleReports, testDrafts, couplePets;
var init_schema = __esm({
  "src/server/db/schema.ts"() {
    "use strict";
    bytea = customType({
      dataType() {
        return "bytea";
      }
    });
    users = pgTable("users", {
      id: text("id").primaryKey(),
      login: text("login").notNull().unique(),
      passwordHash: text("password_hash").notNull(),
      name: text("name").notNull(),
      gender: text("gender"),
      // 'male' | 'female'
      avatarEmoji: text("avatar_emoji").notNull().default("sparkles"),
      partnerLogin: text("partner_login"),
      inviteCode: text("invite_code"),
      inviteCodeExpires: text("invite_code_expires"),
      pairedAt: text("paired_at"),
      startDate: text("start_date"),
      city: text("city"),
      loveLanguage: text("love_language"),
      attachmentStyle: text("attachment_style"),
      currentMood: jsonb("current_mood"),
      // { emoji, label, note, updatedAt }
      lastActiveAt: text("last_active_at"),
      createdAt: text("created_at").notNull()
    }, (t) => ({
      partnerLoginIdx: index("users_partner_login_idx").on(t.partnerLogin),
      partnerLoginFk: foreignKey({
        columns: [t.partnerLogin],
        foreignColumns: [t.login],
        name: "users_partner_login_fk"
      }).onDelete("set null")
    }));
    pairRequests = pgTable("pair_requests", {
      id: text("id").primaryKey(),
      fromLogin: text("from_login").notNull().references(() => users.login, { onDelete: "cascade" }),
      fromName: text("from_name").notNull(),
      fromAvatar: text("from_avatar").notNull(),
      toLogin: text("to_login").notNull().references(() => users.login, { onDelete: "cascade" }),
      status: text("status").notNull(),
      // 'PENDING' | 'ACCEPTED' | 'REJECTED'
      createdAt: text("created_at").notNull()
    }, (t) => ({
      fromToIdx: index("pair_requests_from_to_idx").on(t.fromLogin, t.toLogin),
      toLoginIdx: index("pair_requests_to_login_idx").on(t.toLogin),
      statusIdx: index("pair_requests_status_idx").on(t.status)
    }));
    coupleData = pgTable("couple_data", {
      id: text("id").primaryKey(),
      // using the 'login1_login2' sorted key
      data: jsonb("data").notNull(),
      lastUpdatedAt: text("last_updated_at").notNull()
    });
    couples = pgTable("couples", {
      id: text("id").primaryKey(),
      user1Id: text("user1_id").references(() => users.id, { onDelete: "cascade" }),
      user2Id: text("user2_id").references(() => users.id, { onDelete: "cascade" }),
      status: text("status").default("active").notNull(),
      xpPoints: integer("xp_points").default(0).notNull(),
      currentLevel: integer("current_level").default(1).notNull(),
      streakDays: integer("streak_days").default(0).notNull(),
      startDate: text("start_date"),
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
    });
    testSessions = pgTable("test_sessions", {
      id: text("id").primaryKey(),
      testId: text("test_id").notNull(),
      coupleId: text("couple_id").notNull(),
      testClass: text("test_class").default("couple").notNull(),
      // 'individual' | 'couple'
      status: text("status").default("in_progress").notNull(),
      // 'in_progress' | 'completed'
      completedAt: timestamp("completed_at", { withTimezone: true }),
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
    }, (t) => ({
      coupleIdIdx: index("test_sessions_couple_id_idx").on(t.coupleId),
      testIdIdx: index("test_sessions_test_id_idx").on(t.testId),
      statusIdx: index("test_sessions_status_idx").on(t.status)
    }));
    testAnswers = pgTable("test_answers", {
      id: text("id").primaryKey(),
      sessionId: text("session_id").references(() => testSessions.id, { onDelete: "cascade" }).notNull(),
      userId: text("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
      questionId: text("question_id").notNull(),
      scaleId: text("scale_id"),
      selectedValue: text("selected_value").notNull(),
      weight: numeric("weight", { precision: 5, scale: 2 }).default("1.00").notNull(),
      reactionTimeMs: integer("reaction_time_ms"),
      toggleCount: integer("toggle_count").default(0).notNull(),
      targetType: varchar("target_type", { length: 24 }).default("self").notNull(),
      // 'self' | 'partner_observation'
      rawPayload: jsonb("raw_payload"),
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
    }, (t) => ({
      uniqUserQuestion: unique("uniq_user_session_question").on(t.sessionId, t.userId, t.questionId),
      sessionIdx: index("test_answers_session_idx").on(t.sessionId),
      userIdIdx: index("test_answers_user_idx").on(t.userId)
    }));
    chatMessages = pgTable("chat_messages", {
      id: text("id").primaryKey(),
      coupleId: text("couple_id").notNull(),
      senderLogin: text("sender_login").notNull(),
      role: text("role").notNull(),
      // 'partner1', 'partner2', 'ai'
      content: text("content").notNull(),
      isRead: boolean("is_read").default(false),
      createdAt: text("created_at").notNull()
    }, (t) => ({
      coupleCreatedIdx: index("chat_messages_couple_created_idx").on(t.coupleId, t.createdAt),
      senderIdx: index("chat_messages_sender_login_idx").on(t.senderLogin)
    }));
    relationshipMetrics = pgTable("relationship_metrics", {
      id: text("id").primaryKey(),
      coupleId: text("couple_id").notNull(),
      metricDate: text("metric_date").notNull(),
      // YYYY-MM-DD
      radarScores: jsonb("radar_scores").notNull(),
      // { trust, communication, passion, sharedValues, care, dailyLife }
      moodAverage: real("mood_average"),
      moodEntriesCount: integer("mood_entries_count").default(0),
      interactionCount: integer("interaction_count").default(0),
      quizCompleted: boolean("quiz_completed").default(false),
      streakDays: integer("streak_days").default(0),
      createdAt: text("created_at").notNull()
    }, (t) => ({
      unq: unique().on(t.coupleId, t.metricDate)
    }));
    aiInsights = pgTable("ai_insights", {
      id: text("id").primaryKey(),
      coupleId: text("couple_id").notNull(),
      type: text("type").notNull(),
      // 'weekly' | 'risk_alert'
      content: jsonb("content").notNull(),
      periodStart: text("period_start").notNull(),
      periodEnd: text("period_end").notNull(),
      createdAt: text("created_at").notNull()
    }, (t) => ({
      coupleCreatedIdx: index("ai_insights_couple_created_idx").on(t.coupleId, t.createdAt)
    }));
    photos = pgTable("photos", {
      id: text("id").primaryKey(),
      coupleId: text("couple_id").notNull(),
      uploaderLogin: text("uploader_login").notNull().references(() => users.login, { onDelete: "cascade" }),
      imageBytes: bytea("image_bytes").notNull(),
      mimeType: text("mime_type").notNull(),
      caption: text("caption"),
      width: integer("width"),
      height: integer("height"),
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
    }, (t) => ({
      coupleIdIdx: index("photos_couple_id_idx").on(t.coupleId),
      createdAtIdx: index("photos_created_at_idx").on(t.createdAt)
    }));
    dateEvents = pgTable("date_events", {
      id: text("id").primaryKey(),
      coupleId: text("couple_id").notNull(),
      title: text("title").notNull(),
      description: text("description"),
      location: text("location"),
      eventDate: text("event_date").notNull(),
      status: text("status").default("planned").notNull(),
      // 'planned' | 'completed' | 'cancelled'
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
    }, (t) => ({
      coupleIdIdx: index("date_events_couple_id_idx").on(t.coupleId)
    }));
    careNotes = pgTable("care_notes", {
      id: text("id").primaryKey(),
      coupleId: text("couple_id").notNull(),
      authorLogin: text("author_login").notNull(),
      targetLogin: text("target_login").notNull(),
      content: text("content").notNull(),
      category: text("category").default("general").notNull(),
      isCompleted: boolean("is_completed").default(false).notNull(),
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
    }, (t) => ({
      coupleIdIdx: index("care_notes_couple_id_idx").on(t.coupleId)
    }));
    timeCapsules = pgTable("time_capsules", {
      id: text("id").primaryKey(),
      coupleId: text("couple_id").notNull(),
      authorLogin: text("author_login").notNull(),
      title: text("title").notNull(),
      content: text("content").notNull(),
      openAt: text("open_at").notNull(),
      isOpened: boolean("is_opened").default(false).notNull(),
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
    }, (t) => ({
      coupleIdIdx: index("time_capsules_couple_id_idx").on(t.coupleId)
    }));
    pushSubscriptions = pgTable("push_subscriptions", {
      id: text("id").primaryKey(),
      userLogin: text("user_login").notNull(),
      coupleId: text("couple_id"),
      subscription: jsonb("subscription").notNull(),
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
    }, (t) => ({
      userLoginIdx: index("push_subscriptions_user_idx").on(t.userLogin)
    }));
    coupleEvents = pgTable("couple_events", {
      id: text("id").primaryKey(),
      coupleId: text("couple_id").notNull(),
      targetLogin: text("target_login").notNull(),
      senderLogin: text("sender_login").notNull(),
      eventType: text("event_type").notNull(),
      // 'touch' | 'chat_message' | 'couple_updated'
      payload: jsonb("payload").notNull(),
      createdAt: text("created_at").notNull()
    }, (t) => ({
      coupleTargetIdx: index("couple_events_target_idx").on(t.targetLogin, t.createdAt),
      coupleIdIdx: index("couple_events_couple_idx").on(t.coupleId, t.createdAt)
    }));
    userPsychProfiles = pgTable("user_psych_profiles", {
      userId: text("user_id").references(() => users.id, { onDelete: "cascade" }).primaryKey(),
      coupleId: text("couple_id").notNull(),
      sessionId: text("session_id").notNull(),
      traitScores: jsonb("trait_scores"),
      // S1..S24 normalized 0..100
      dominantVectors: jsonb("dominant_vectors"),
      eSafety: numeric("e_safety", { precision: 5, scale: 2 }).notNull().default("50.00"),
      aAutonomy: numeric("a_autonomy", { precision: 5, scale: 2 }).notNull().default("50.00"),
      cCloseness: numeric("c_closeness", { precision: 5, scale: 2 }).notNull().default("50.00"),
      rRepair: numeric("r_repair", { precision: 5, scale: 2 }).notNull().default("50.00"),
      vFuture: numeric("v_future", { precision: 5, scale: 2 }).notNull().default("50.00"),
      consistencyScore: numeric("consistency_score", { precision: 5, scale: 2 }),
      rawResponses: jsonb("raw_responses"),
      updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
    });
    coupleReports = pgTable("couple_reports", {
      id: text("id").primaryKey(),
      sessionId: text("session_id").notNull(),
      coupleId: text("couple_id").notNull().unique(),
      radarMetrics: jsonb("radar_metrics"),
      // 6 integral spheres: trust, closeness, communication, values, intimacy, lifestyle
      radarTrust: numeric("radar_trust", { precision: 5, scale: 2 }).notNull().default("50.00"),
      radarCloseness: numeric("radar_closeness", { precision: 5, scale: 2 }).notNull().default("50.00"),
      radarCommunication: numeric("radar_communication", { precision: 5, scale: 2 }).notNull().default("50.00"),
      radarIntimacy: numeric("radar_intimacy", { precision: 5, scale: 2 }).notNull().default("50.00"),
      radarValues: numeric("radar_values", { precision: 5, scale: 2 }).notNull().default("50.00"),
      radarLifestyle: numeric("radar_lifestyle", { precision: 5, scale: 2 }).notNull().default("50.00"),
      personalityTypes: jsonb("personality_types"),
      archetypeTitle: text("archetype_title").notNull(),
      archetypeDescription: text("archetype_description").notNull(),
      leadSpheres: jsonb("lead_spheres").notNull(),
      synergyPoints: jsonb("synergy_points"),
      growthZones: jsonb("growth_zones"),
      blindSpots: jsonb("blind_spots"),
      calculatedAt: timestamp("calculated_at", { withTimezone: true }).defaultNow().notNull(),
      createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
    });
    testDrafts = pgTable("test_drafts", {
      id: uuid("id").defaultRandom().primaryKey(),
      userId: text("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
      testId: varchar("test_id", { length: 64 }).notNull(),
      currentQuestionIndex: integer("current_question_index").default(0).notNull(),
      answers: jsonb("answers").notNull(),
      updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull()
    }, (table) => ({
      userTestDraftIdx: uniqueIndex("user_test_draft_idx").on(table.userId, table.testId)
    }));
    couplePets = pgTable("couple_pets", {
      id: uuid("id").defaultRandom().primaryKey(),
      coupleId: text("couple_id").references(() => couples.id, { onDelete: "cascade" }).notNull().unique(),
      pairKey: varchar("pair_key", { length: 120 }).notNull().unique(),
      // Identification and birth status
      species: varchar("species", { length: 20 }).notNull().default("dog"),
      // 'dog' | 'cat'
      name: varchar("name", { length: 50 }).notNull().default("\u0411\u0443\u0441\u0438\u043D\u043A\u0430"),
      nameStatus: varchar("name_status", { length: 20 }).notNull().default("confirmed"),
      // 'pending_partner' | 'confirmed'
      nameProposedBy: text("name_proposed_by").references(() => users.id),
      isOnboardingCompleted: boolean("is_onboarding_completed").notNull().default(false),
      // Life stats (0-100)
      hunger: integer("hunger").notNull().default(85),
      // Satiety
      joy: integer("joy").notNull().default(90),
      // Joy
      energy: integer("energy").notNull().default(65),
      // Energy
      cleanliness: integer("cleanliness").notNull().default(80),
      // Cleanliness
      mood: varchar("mood", { length: 20 }).notNull().default("happy"),
      // Mood state
      // Progress and level
      level: integer("level").notNull().default(1),
      experience: integer("experience").notNull().default(0),
      // Total pet XP
      weightKg: numeric("weight_kg", { precision: 4, scale: 2 }).notNull().default("1.20"),
      // Timestamps for stat decay calculation
      lastFedAt: timestamp("last_fed_at", { withTimezone: true, mode: "string" }).defaultNow().notNull(),
      lastPlayedAt: timestamp("last_played_at", { withTimezone: true, mode: "string" }).defaultNow().notNull(),
      lastRestedAt: timestamp("last_rested_at", { withTimezone: true, mode: "string" }).defaultNow().notNull(),
      lastWashedAt: timestamp("last_washed_at", { withTimezone: true, mode: "string" }).defaultNow().notNull(),
      lastInteractionAt: timestamp("last_interaction_at", { withTimezone: true, mode: "string" }).defaultNow().notNull(),
      lastActionBy: text("last_action_by").references(() => users.id),
      createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).defaultNow().notNull(),
      updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }).defaultNow().notNull()
    }, (t) => ({
      createdIdx: index("couple_pets_created_idx").on(t.createdAt),
      coupleIdIdx: index("couple_pets_couple_id_idx").on(t.coupleId),
      pairKeyIdx: index("couple_pets_pair_key_idx").on(t.pairKey)
    }));
  }
});

// src/server/core/logger.ts
import winston from "winston";
var isProd, customLevels, formatError, prodFormat, devFormat, winstonLogger, logger;
var init_logger = __esm({
  "src/server/core/logger.ts"() {
    "use strict";
    isProd = process.env.NODE_ENV === "production";
    customLevels = {
      levels: {
        error: 0,
        security: 1,
        warn: 2,
        info: 3,
        debug: 4
      },
      colors: {
        error: "red",
        security: "magenta",
        warn: "yellow",
        info: "green",
        debug: "blue"
      }
    };
    winston.addColors(customLevels.colors);
    formatError = (err) => {
      if (err instanceof Error) {
        return { name: err.name, message: err.message, stack: err.stack };
      } else if (err && typeof err === "object") {
        return { message: JSON.stringify(err) };
      } else if (err) {
        return { message: String(err) };
      }
      return void 0;
    };
    prodFormat = winston.format.combine(
      winston.format.timestamp(),
      winston.format.errors({ stack: true }),
      winston.format.json()
      // Cloud Logging automatically parses this
    );
    devFormat = winston.format.combine(
      winston.format.timestamp(),
      winston.format.colorize({ all: true }),
      winston.format.printf(({ level, message, timestamp: timestamp2, context, error }) => {
        const details = context || error ? `
  ${JSON.stringify({ ...context || {}, ...error ? { error } : {} }, null, 2)}` : "";
        return `[${timestamp2}] ${level}: ${message}${details}`;
      })
    );
    winstonLogger = winston.createLogger({
      levels: customLevels.levels,
      level: isProd ? "info" : "debug",
      transports: [
        new winston.transports.Console({
          format: isProd ? prodFormat : devFormat
        })
      ]
    });
    logger = {
      info: (message, context) => {
        winstonLogger.info(message, { context });
      },
      warn: (message, context, err) => {
        winstonLogger.warn(message, { context, error: formatError(err) });
      },
      error: (message, err, context) => {
        winstonLogger.error(message, { context, error: formatError(err) });
      },
      security: (message, context) => {
        winstonLogger.log("security", message, { context });
      },
      debug: (message, context) => {
        winstonLogger.log("debug", message, { context });
      }
    };
  }
});

// src/server/db/client.ts
import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool, neonConfig } from "@neondatabase/serverless";
import WebSocket from "ws";
var isSqlConfigured, getConnectionString, createPool, getDb, db;
var init_client = __esm({
  "src/server/db/client.ts"() {
    "use strict";
    init_schema();
    init_logger();
    neonConfig.poolQueryViaFetch = true;
    neonConfig.webSocketConstructor = WebSocket;
    isSqlConfigured = () => {
      if (process.env.DATABASE_URL && process.env.DATABASE_URL.trim() !== "") return true;
      if (process.env.POSTGRES_URL && process.env.POSTGRES_URL.trim() !== "") return true;
      if (process.env.NEON_DATABASE_URL && process.env.NEON_DATABASE_URL.trim() !== "") return true;
      if (process.env.MY_DATABASE_URL && process.env.MY_DATABASE_URL.trim() !== "") return true;
      if (process.env.SQL_HOST && process.env.SQL_USER && process.env.SQL_DB_NAME && process.env.SQL_HOST.trim() !== "") return true;
      if (process.env.PGHOST && process.env.PGUSER && process.env.PGDATABASE && process.env.PGHOST.trim() !== "") return true;
      return false;
    };
    getConnectionString = () => {
      let raw = null;
      if (process.env.DATABASE_URL && process.env.DATABASE_URL.trim() !== "") {
        raw = process.env.DATABASE_URL;
      } else if (process.env.POSTGRES_URL && process.env.POSTGRES_URL.trim() !== "") {
        raw = process.env.POSTGRES_URL;
      } else if (process.env.NEON_DATABASE_URL && process.env.NEON_DATABASE_URL.trim() !== "") {
        raw = process.env.NEON_DATABASE_URL;
      } else if (process.env.MY_DATABASE_URL && process.env.MY_DATABASE_URL.trim() !== "") {
        raw = process.env.MY_DATABASE_URL;
      } else if (process.env.SQL_HOST && (process.env.SQL_USER || process.env.SQL_ADMIN_USER) && process.env.SQL_DB_NAME && process.env.SQL_HOST.trim() !== "") {
        const user = process.env.SQL_USER || process.env.SQL_ADMIN_USER || "";
        const password = process.env.SQL_PASSWORD || process.env.SQL_ADMIN_PASSWORD || "";
        const port = process.env.SQL_PORT || "5432";
        raw = `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${process.env.SQL_HOST}:${port}/${process.env.SQL_DB_NAME}?sslmode=require`;
      } else if (process.env.PGHOST && process.env.PGUSER && process.env.PGDATABASE && process.env.PGHOST.trim() !== "") {
        const user = process.env.PGUSER || "";
        const password = process.env.PGPASSWORD || "";
        const port = process.env.PGPORT || "5432";
        raw = `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${process.env.PGHOST}:${port}/${process.env.PGDATABASE}?sslmode=require`;
      }
      return raw ? raw.replace(/[?&]channel_binding=[^&]*(&?)/, (m, tail) => tail ? m.startsWith("?") ? "?" : "&" : "").replace(/[?&]$/, "") : null;
    };
    createPool = () => {
      const connStr = getConnectionString();
      if (!connStr) {
        return null;
      }
      if (!globalThis._neonPool) {
        globalThis._neonPool = new Pool({
          connectionString: connStr,
          max: 10,
          connectionTimeoutMillis: 1e4
        });
        globalThis._neonPool.on("error", (err) => {
          logger.warn("Neon pool connection notice:", void 0, err);
        });
      }
      return globalThis._neonPool;
    };
    getDb = () => {
      if (globalThis._neonDb) {
        return globalThis._neonDb;
      }
      const pool = isSqlConfigured() ? createPool() : null;
      globalThis._neonDb = pool ? drizzle(pool, { schema: schema_exports }) : drizzle(new Pool({ connectionString: "postgresql://dummy:dummy@127.0.0.1:5432/dummy" }), { schema: schema_exports });
      return globalThis._neonDb;
    };
    db = getDb();
  }
});

// src/server/shared/errors/index.ts
function isDatabaseError(err) {
  if (!err) return false;
  if (err instanceof DatabaseUnavailableError || err.code === "DB_UNAVAILABLE" || err.status === 503 || err.statusCode === 503) {
    return true;
  }
  const msg = String(err.message || "");
  const code = String(err.code || "");
  if (code === "ECONNREFUSED" || code === "ETIMEDOUT" || code === "ENOTFOUND" || code === "57P01" || // admin_shutdown
  code === "08001" || // sqlclient_unable_to_establish_sqlconnection
  code === "08006" || // connection_failure
  code === "08003" || // connection_does_not_exist
  msg.includes("fetch failed") || msg.includes("connection timeout") || msg.includes("connect ECONNREFUSED") || msg.includes("NeonDbError") || msg.includes("WebSocket connection") || msg.includes("Error connecting to database")) {
    return true;
  }
  return false;
}
var DatabaseUnavailableError;
var init_errors = __esm({
  "src/server/shared/errors/index.ts"() {
    "use strict";
    DatabaseUnavailableError = class _DatabaseUnavailableError extends Error {
      constructor(message = "\u0421\u0435\u0440\u0432\u0438\u0441 \u0432\u0440\u0435\u043C\u0435\u043D\u043D\u043E \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D, \u043F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0447\u0435\u0440\u0435\u0437 \u043C\u0438\u043D\u0443\u0442\u0443") {
        super(message);
        this.statusCode = 503;
        this.status = 503;
        this.code = "DB_UNAVAILABLE";
        this.name = "DatabaseUnavailableError";
        Object.setPrototypeOf(this, _DatabaseUnavailableError.prototype);
      }
    };
  }
});

// src/server/services/storageService.ts
var storageService_exports = {};
__export(storageService_exports, {
  findUserByLogin: () => findUserByLogin,
  findUserByQuery: () => findUserByQuery,
  getCoupleData: () => getCoupleData,
  mergeCoupleData: () => mergeCoupleData,
  readEmergencyFile: () => readEmergencyFile,
  saveCoupleData: () => saveCoupleData,
  upsertUser: () => upsertUser,
  writeEmergencyFile: () => writeEmergencyFile
});
import fs from "fs";
import path from "path";
import { sql, eq, or } from "drizzle-orm";
function ensureDataDir() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch (err) {
    logger.error("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0437\u0434\u0430\u0442\u044C \u0434\u0438\u0440\u0435\u043A\u0442\u043E\u0440\u0438\u044E \u0434\u043B\u044F \u0430\u0432\u0430\u0440\u0438\u0439\u043D\u043E\u0433\u043E \u0445\u0440\u0430\u043D\u0438\u043B\u0438\u0449\u0430", err, { path: DATA_DIR });
  }
}
function readEmergencyFile() {
  if (isProd2()) {
    return {
      users: {},
      pairRequests: [],
      coupleData: {},
      chatMessages: [],
      rateLimits: {},
      photos: [],
      couplePets: {},
      coupleEvents: [],
      testDrafts: {},
      testSessions: [],
      testAnswers: [],
      userPsychProfiles: {},
      coupleReports: {}
    };
  }
  ensureDataDir();
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      return {
        users: parsed.users || {},
        pairRequests: parsed.pairRequests || [],
        coupleData: parsed.coupleData || {},
        chatMessages: parsed.chatMessages || [],
        rateLimits: parsed.rateLimits || {},
        photos: parsed.photos || [],
        couplePets: parsed.couplePets || {},
        coupleEvents: parsed.coupleEvents || [],
        testDrafts: parsed.testDrafts || {},
        testSessions: parsed.testSessions || [],
        testAnswers: parsed.testAnswers || [],
        userPsychProfiles: parsed.userPsychProfiles || {},
        coupleReports: parsed.coupleReports || {}
      };
    }
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0447\u0442\u0435\u043D\u0438\u044F \u0430\u0432\u0430\u0440\u0438\u0439\u043D\u043E\u0433\u043E \u0444\u0430\u0439\u043B\u0430 db_store.json", err);
  }
  return {
    users: {},
    pairRequests: [],
    coupleData: {},
    chatMessages: [],
    rateLimits: {},
    photos: [],
    couplePets: {},
    coupleEvents: [],
    testDrafts: {},
    testSessions: [],
    testAnswers: [],
    userPsychProfiles: {},
    coupleReports: {}
  };
}
function writeEmergencyFile(data) {
  if (isProd2()) {
    return;
  }
  ensureDataDir();
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0437\u0430\u043F\u0438\u0441\u0438 \u0432 \u0430\u0432\u0430\u0440\u0438\u0439\u043D\u044B\u0439 \u0444\u0430\u0439\u043B db_store.json", err);
  }
}
async function findUserByLogin(login) {
  const clean = login.trim().toLowerCase().replace(/^@/, "");
  if (!clean) return void 0;
  if (isProd2()) {
    if (!isSqlConfigured() || !db) {
      throw new DatabaseUnavailableError();
    }
    try {
      const res = await db.select().from(users).where(sql`LOWER(${users.login}) = ${clean}`).limit(1);
      return res && res.length > 0 ? res[0] : void 0;
    } catch (err) {
      logger.error("SQL \u0437\u0430\u043F\u0440\u043E\u0441 findUserByLogin \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u043B\u0441\u044F \u0441\u0431\u043E\u0435\u043C \u0432 production (fail-fast)", err, { login: clean });
      throw new DatabaseUnavailableError();
    }
  }
  let sqlUser;
  if (isSqlConfigured() && db) {
    try {
      const res = await db.select().from(users).where(sql`LOWER(${users.login}) = ${clean}`).limit(1);
      if (res && res.length > 0) {
        sqlUser = res[0];
      }
    } catch (err) {
      logger.warn("SQL \u0437\u0430\u043F\u0440\u043E\u0441 findUserByLogin \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u043B\u0441\u044F \u0441 \u043E\u0448\u0438\u0431\u043A\u043E\u0439, \u043F\u0435\u0440\u0435\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435 \u043D\u0430 \u0440\u0435\u0437\u0435\u0440\u0432\u043D\u044B\u0439 \u0444\u0430\u0439\u043B", { login: clean }, err);
    }
  }
  const store = readEmergencyFile();
  const jsonUser = store.users[clean] || Object.values(store.users).find((u) => u && String(u.login).toLowerCase() === clean);
  if (sqlUser && jsonUser) {
    return {
      ...sqlUser,
      ...jsonUser,
      partnerLogin: jsonUser.partnerLogin || sqlUser.partnerLogin,
      pairedAt: jsonUser.pairedAt || sqlUser.pairedAt
    };
  }
  return sqlUser || jsonUser;
}
async function findUserByQuery(query) {
  const clean = query.trim().toLowerCase().replace(/^@/, "");
  if (!clean) return void 0;
  if (isProd2()) {
    if (!isSqlConfigured() || !db) {
      throw new DatabaseUnavailableError();
    }
    try {
      const res = await db.select().from(users).where(
        or(
          eq(users.login, clean),
          sql`LOWER(${users.login}) = ${clean}`,
          sql`LOWER(${users.name}) = ${clean}`
        )
      ).limit(1);
      return res && res.length > 0 ? res[0] : void 0;
    } catch (err) {
      logger.error("SQL \u0437\u0430\u043F\u0440\u043E\u0441 findUserByQuery \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u043B\u0441\u044F \u0441\u0431\u043E\u0435\u043C \u0432 production (fail-fast)", err, { query: clean });
      throw new DatabaseUnavailableError();
    }
  }
  let sqlUser;
  if (isSqlConfigured() && db) {
    try {
      const res = await db.select().from(users).where(
        or(
          eq(users.login, clean),
          sql`LOWER(${users.login}) = ${clean}`,
          sql`LOWER(${users.name}) = ${clean}`
        )
      ).limit(1);
      if (res && res.length > 0) {
        sqlUser = res[0];
      }
    } catch (err) {
      logger.warn("SQL \u0437\u0430\u043F\u0440\u043E\u0441 findUserByQuery \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u043B\u0441\u044F \u0441 \u043E\u0448\u0438\u0431\u043A\u043E\u0439, \u043F\u0435\u0440\u0435\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435 \u043D\u0430 \u0440\u0435\u0437\u0435\u0440\u0432\u043D\u044B\u0439 \u0444\u0430\u0439\u043B", { query: clean }, err);
    }
  }
  const store = readEmergencyFile();
  const jsonUser = store.users[clean] || Object.values(store.users).find(
    (u) => u && (String(u.login).toLowerCase() === clean || String(u.name || "").toLowerCase() === clean)
  );
  if (sqlUser && jsonUser) {
    return {
      ...sqlUser,
      ...jsonUser,
      partnerLogin: jsonUser.partnerLogin || sqlUser.partnerLogin,
      pairedAt: jsonUser.pairedAt || sqlUser.pairedAt
    };
  }
  return sqlUser || jsonUser;
}
async function upsertUser(userData) {
  const cleanLogin = userData.login.trim().toLowerCase().replace(/^@/, "");
  const normalizedData = { ...userData, login: cleanLogin };
  if (isProd2()) {
    if (!isSqlConfigured() || !db) {
      throw new DatabaseUnavailableError();
    }
    try {
      await db.insert(users).values(normalizedData).onConflictDoUpdate({
        target: users.login,
        set: normalizedData
      });
      return;
    } catch (err) {
      logger.error("SQL \u0437\u0430\u043F\u0438\u0441\u044C \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u043B\u0430\u0441\u044C \u0441\u0431\u043E\u0435\u043C \u0432 production (fail-fast)", err, { login: cleanLogin });
      throw new DatabaseUnavailableError();
    }
  }
  if (isSqlConfigured() && db) {
    try {
      await db.insert(users).values(normalizedData).onConflictDoUpdate({
        target: users.login,
        set: normalizedData
      });
    } catch (err) {
      logger.error("SQL \u0437\u0430\u043F\u0438\u0441\u044C \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u043B\u0430\u0441\u044C \u0441\u0431\u043E\u0435\u043C, \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u0435 \u0432 \u0430\u0432\u0430\u0440\u0438\u0439\u043D\u043E\u0435 \u0445\u0440\u0430\u043D\u0438\u043B\u0438\u0449\u0435", err, { login: cleanLogin });
    }
  }
  const store = readEmergencyFile();
  store.users[cleanLogin] = { ...store.users[cleanLogin] || {}, ...normalizedData };
  writeEmergencyFile(store);
}
function mergeCoupleData(existing, incoming) {
  if (!existing) return incoming || {};
  if (!incoming) return existing || {};
  const merged = { ...existing, ...incoming };
  if (incoming.level !== void 0) merged.level = existing.level || 1;
  if (incoming.levelName !== void 0) merged.levelName = existing.levelName || "\u041F\u0435\u0440\u0432\u044B\u0439 \u0448\u0430\u0433";
  if (incoming.testsCompletedCount !== void 0) merged.testsCompletedCount = existing.testsCompletedCount || 0;
  if (merged.coupleProfile) {
    if (incoming.coupleProfile?.level !== void 0) merged.coupleProfile.level = existing.coupleProfile?.level || 1;
    if (incoming.coupleProfile?.levelName !== void 0) merged.coupleProfile.levelName = existing.coupleProfile?.levelName || "\u041F\u0435\u0440\u0432\u044B\u0439 \u0448\u0430\u0433";
    if (incoming.coupleProfile?.testsCompletedCount !== void 0) merged.coupleProfile.testsCompletedCount = existing.coupleProfile?.testsCompletedCount || 0;
  }
  if (Array.isArray(existing.tests) && Array.isArray(incoming.tests)) {
    const testMap = /* @__PURE__ */ new Map();
    existing.tests.forEach((t) => testMap.set(t.id, t));
    incoming.tests.forEach((t) => {
      const ex = testMap.get(t.id);
      if (ex) {
        testMap.set(t.id, {
          ...ex,
          ...t,
          questions: Array.isArray(t.questions) && t.questions.length > 0 ? t.questions : ex.questions,
          userAnswers: { ...ex.userAnswers || {}, ...t.userAnswers || {} },
          partnerAnswers: { ...ex.partnerAnswers || {}, ...t.partnerAnswers || {} },
          partner1Answers: { ...ex.partner1Answers || {}, ...t.partner1Answers || {} },
          partner2Answers: { ...ex.partner2Answers || {}, ...t.partner2Answers || {} },
          partner1Done: !!(ex.partner1Done || t.partner1Done),
          partner2Done: !!(ex.partner2Done || t.partner2Done),
          score: t.score !== void 0 ? t.score : ex.score,
          completedAt: t.completedAt || ex.completedAt
        });
      } else {
        testMap.set(t.id, t);
      }
    });
    merged.tests = Array.from(testMap.values());
  }
  if (Array.isArray(existing.pulseHistory) && Array.isArray(incoming.pulseHistory)) {
    const pulseMap = /* @__PURE__ */ new Map();
    existing.pulseHistory.forEach((p) => pulseMap.set(p.id || p.date, p));
    incoming.pulseHistory.forEach((p) => pulseMap.set(p.id || p.date, { ...pulseMap.get(p.id || p.date) || {}, ...p }));
    merged.pulseHistory = Array.from(pulseMap.values()).sort((a, b) => a.date > b.date ? -1 : 1);
  }
  if (Array.isArray(existing.challenges) && Array.isArray(incoming.challenges)) {
    const challMap = /* @__PURE__ */ new Map();
    existing.challenges.forEach((c) => challMap.set(c.id, c));
    incoming.challenges.forEach((c) => challMap.set(c.id, { ...challMap.get(c.id) || {}, ...c }));
    merged.challenges = Array.from(challMap.values());
  }
  if (Array.isArray(existing.wishlist) && Array.isArray(incoming.wishlist)) {
    const wishMap = /* @__PURE__ */ new Map();
    existing.wishlist.forEach((w) => wishMap.set(w.id, w));
    incoming.wishlist.forEach((w) => wishMap.set(w.id, { ...wishMap.get(w.id) || {}, ...w }));
    merged.wishlist = Array.from(wishMap.values());
  }
  if (Array.isArray(existing.dateInvites) && Array.isArray(incoming.dateInvites)) {
    const dateMap = /* @__PURE__ */ new Map();
    existing.dateInvites.forEach((d) => dateMap.set(d.id, d));
    incoming.dateInvites.forEach((d) => dateMap.set(d.id, { ...dateMap.get(d.id) || {}, ...d }));
    merged.dateInvites = Array.from(dateMap.values());
  }
  if (Array.isArray(existing.smallCravings) && Array.isArray(incoming.smallCravings)) {
    const cMap = /* @__PURE__ */ new Map();
    existing.smallCravings.forEach((c) => cMap.set(c.id, c));
    incoming.smallCravings.forEach((c) => cMap.set(c.id, { ...cMap.get(c.id) || {}, ...c }));
    merged.smallCravings = Array.from(cMap.values());
  }
  if (incoming.flowerPreferences) {
    merged.flowerPreferences = { ...existing.flowerPreferences || {}, ...incoming.flowerPreferences };
  }
  if (incoming.coupleProfile) {
    merged.coupleProfile = { ...existing.coupleProfile || {}, ...incoming.coupleProfile };
  }
  if (incoming.coupleXP !== void 0 || existing.coupleXP !== void 0) {
    merged.coupleXP = Math.max(Number(existing.coupleXP) || 0, Number(incoming.coupleXP) || 0);
  }
  if (Array.isArray(existing.xpHistory) && Array.isArray(incoming.xpHistory)) {
    const xpMap = /* @__PURE__ */ new Map();
    existing.xpHistory.forEach((x) => xpMap.set(x.id || `${x.date}_${x.action}`, x));
    incoming.xpHistory.forEach((x) => xpMap.set(x.id || `${x.date}_${x.action}`, x));
    merged.xpHistory = Array.from(xpMap.values());
  }
  if (Array.isArray(existing.timeCapsules) && Array.isArray(incoming.timeCapsules)) {
    const tcMap = /* @__PURE__ */ new Map();
    existing.timeCapsules.forEach((t) => tcMap.set(t.id, t));
    incoming.timeCapsules.forEach((t) => tcMap.set(t.id, { ...tcMap.get(t.id) || {}, ...t }));
    merged.timeCapsules = Array.from(tcMap.values());
  }
  if (Array.isArray(existing.loveTaps) && Array.isArray(incoming.loveTaps)) {
    const ltMap = /* @__PURE__ */ new Map();
    existing.loveTaps.forEach((t) => ltMap.set(t.id, t));
    incoming.loveTaps.forEach((t) => ltMap.set(t.id, { ...ltMap.get(t.id) || {}, ...t }));
    merged.loveTaps = Array.from(ltMap.values()).slice(-50);
  }
  if (Array.isArray(existing.scheduleEvents) || Array.isArray(incoming.scheduleEvents)) {
    const evMap = /* @__PURE__ */ new Map();
    (existing.scheduleEvents || []).forEach((e) => evMap.set(e.id, e));
    (incoming.scheduleEvents || []).forEach((e) => evMap.set(e.id, { ...evMap.get(e.id) || {}, ...e }));
    merged.scheduleEvents = Array.from(evMap.values()).filter((e) => !e.deleted);
  }
  if (Array.isArray(existing.moodHistory) || Array.isArray(incoming.moodHistory)) {
    const mdMap = /* @__PURE__ */ new Map();
    (existing.moodHistory || []).forEach((m) => mdMap.set(m.id || m.date, m));
    (incoming.moodHistory || []).forEach((m) => mdMap.set(m.id || m.date, { ...mdMap.get(m.id || m.date) || {}, ...m }));
    merged.moodHistory = Array.from(mdMap.values());
  }
  if (Array.isArray(existing.achievements) || Array.isArray(incoming.achievements)) {
    const achMap = /* @__PURE__ */ new Map();
    (existing.achievements || []).forEach((a) => achMap.set(a.id, a));
    (incoming.achievements || []).forEach((a) => achMap.set(a.id, { ...achMap.get(a.id) || {}, ...a }));
    merged.achievements = Array.from(achMap.values());
  }
  if (existing.dailyQuiz || incoming.dailyQuiz) {
    const exQuiz = existing.dailyQuiz || {};
    const inQuiz = incoming.dailyQuiz || {};
    if (exQuiz.id === inQuiz.id) {
      merged.dailyQuiz = {
        ...exQuiz,
        ...inQuiz,
        partner1Answer: inQuiz.partner1Answer || exQuiz.partner1Answer,
        partner2Answer: inQuiz.partner2Answer || exQuiz.partner2Answer,
        isMatch: inQuiz.isMatch || exQuiz.isMatch
      };
    } else if (inQuiz.id && (!exQuiz.id || inQuiz.id > exQuiz.id)) {
      merged.dailyQuiz = inQuiz;
    } else {
      merged.dailyQuiz = exQuiz;
    }
  }
  if (Array.isArray(existing.feedItems) || Array.isArray(incoming.feedItems)) {
    const fMap = /* @__PURE__ */ new Map();
    (existing.feedItems || []).forEach((f) => fMap.set(f.id || f.title, f));
    (incoming.feedItems || []).forEach((f) => fMap.set(f.id || f.title, { ...fMap.get(f.id || f.title) || {}, ...f }));
    merged.feedItems = Array.from(fMap.values()).slice(-50);
  }
  return merged;
}
async function getCoupleData(key) {
  if (isProd2()) {
    if (!isSqlConfigured() || !db) {
      throw new DatabaseUnavailableError();
    }
    try {
      const rows = await db.select().from(coupleData).where(eq(coupleData.id, key)).limit(1);
      return rows && rows.length > 0 ? rows[0].data : null;
    } catch (err) {
      logger.error("SQL \u0447\u0442\u0435\u043D\u0438\u0435 coupleData \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u043B\u043E\u0441\u044C \u0441\u0431\u043E\u0435\u043C \u0432 production (fail-fast)", err, { key });
      throw new DatabaseUnavailableError();
    }
  }
  if (isSqlConfigured() && db) {
    try {
      const rows = await db.select().from(coupleData).where(eq(coupleData.id, key)).limit(1);
      if (rows && rows.length > 0) {
        return rows[0].data;
      }
    } catch (err) {
      logger.warn("SQL \u0447\u0442\u0435\u043D\u0438\u0435 coupleData \u0441\u0431\u043E\u0438\u0442, \u043F\u043E\u043F\u044B\u0442\u043A\u0430 \u0447\u0442\u0435\u043D\u0438\u044F \u0430\u0432\u0430\u0440\u0438\u0439\u043D\u043E\u0433\u043E \u0444\u0430\u0439\u043B\u0430", { key }, err);
    }
  }
  const store = readEmergencyFile();
  return store.coupleData?.[key] || null;
}
async function saveCoupleData(key, data) {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  if (isProd2()) {
    if (!isSqlConfigured() || !db) {
      throw new DatabaseUnavailableError();
    }
    try {
      await db.insert(coupleData).values({
        id: key,
        data,
        lastUpdatedAt: now
      }).onConflictDoUpdate({
        target: coupleData.id,
        set: {
          data,
          lastUpdatedAt: now
        }
      });
      return;
    } catch (err) {
      logger.error("SQL \u0437\u0430\u043F\u0438\u0441\u044C coupleData \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u043B\u0430\u0441\u044C \u0441\u0431\u043E\u0435\u043C \u0432 production (fail-fast)", err, { key });
      throw new DatabaseUnavailableError();
    }
  }
  if (isSqlConfigured() && db) {
    try {
      await db.insert(coupleData).values({
        id: key,
        data,
        lastUpdatedAt: now
      }).onConflictDoUpdate({
        target: coupleData.id,
        set: {
          data,
          lastUpdatedAt: now
        }
      });
    } catch (err) {
      logger.error("SQL \u0437\u0430\u043F\u0438\u0441\u044C coupleData \u0441\u0431\u043E\u0438\u0442, \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u0435 \u0432 \u0430\u0432\u0430\u0440\u0438\u0439\u043D\u044B\u0439 \u0444\u0430\u0439\u043B", err, { key });
    }
  }
  const store = readEmergencyFile();
  if (!store.coupleData) store.coupleData = {};
  store.coupleData[key] = data;
  writeEmergencyFile(store);
}
var DATA_DIR, DB_FILE, isProd2;
var init_storageService = __esm({
  "src/server/services/storageService.ts"() {
    "use strict";
    init_client();
    init_schema();
    init_logger();
    init_errors();
    DATA_DIR = path.join(process.cwd(), "data");
    DB_FILE = path.join(DATA_DIR, "db_store.json");
    isProd2 = () => process.env.NODE_ENV === "production";
  }
});

// src/server/services/pairService.ts
var pairService_exports = {};
__export(pairService_exports, {
  acceptPair: () => acceptPair,
  createPairRequest: () => createPairRequest,
  disconnectPair: () => disconnectPair
});
import { eq as eq5, or as or3, and as and2 } from "drizzle-orm";
import crypto7 from "crypto";
async function acceptPair(cleanMe, cleanPartner) {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  let hasVerifiedRequest = false;
  if (isSqlConfigured() && db) {
    try {
      const pending = await db.select().from(pairRequests).where(and2(eq5(pairRequests.fromLogin, cleanPartner), eq5(pairRequests.toLogin, cleanMe)));
      if (pending.length > 0) {
        hasVerifiedRequest = true;
      }
    } catch (err) {
      if (isProd4()) {
        logger.error("CRITICAL: Pair request lookup failed in production.", err);
        throw new DatabaseUnavailableError();
      }
    }
  }
  if (!hasVerifiedRequest && !isProd4()) {
    const storeForCheck = readEmergencyFile();
    hasVerifiedRequest = (storeForCheck.pairRequests || []).some(
      (r) => r.fromLogin === cleanPartner && r.toLogin === cleanMe
    );
  }
  if (!hasVerifiedRequest) {
    throw { status: 403, message: "\u041D\u0435\u0442 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0451\u043D\u043D\u043E\u0433\u043E \u0437\u0430\u043F\u0440\u043E\u0441\u0430 \u043D\u0430 \u0441\u043E\u0435\u0434\u0438\u043D\u0435\u043D\u0438\u0435" };
  }
  if (isProd4()) {
    if (!isSqlConfigured() || !db) {
      throw new DatabaseUnavailableError();
    }
    try {
      await db.transaction(async (tx) => {
        await tx.update(users).set({ partnerLogin: cleanPartner, pairedAt: now }).where(eq5(users.login, cleanMe));
        await tx.update(users).set({ partnerLogin: cleanMe, pairedAt: now }).where(eq5(users.login, cleanPartner));
        await tx.delete(pairRequests).where(
          or3(
            and2(eq5(pairRequests.fromLogin, cleanPartner), eq5(pairRequests.toLogin, cleanMe)),
            and2(eq5(pairRequests.fromLogin, cleanMe), eq5(pairRequests.toLogin, cleanPartner))
          )
        );
      });
      logger.info("\u0422\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u044F \u0441\u0432\u044F\u0437\u044B\u0432\u0430\u043D\u0438\u044F \u043F\u0430\u0440\u044B \u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0430 (SQL)", {
        partner1: cleanMe,
        partner2: cleanPartner
      });
    } catch (err) {
      logger.error("CRITICAL: Transaction acceptPair failed in production (fail-fast).", err, {
        partner1: cleanMe,
        partner2: cleanPartner
      });
      throw new DatabaseUnavailableError();
    }
    const updatedMe2 = await findUserByLogin(cleanMe);
    const updatedPartner2 = await findUserByLogin(cleanPartner);
    if (updatedMe2?.id && updatedPartner2?.id) {
      const key = [cleanMe, cleanPartner].sort().join("_");
      try {
        await db.insert(couples).values({
          id: key,
          user1Id: updatedMe2.id,
          user2Id: updatedPartner2.id,
          startDate: now.split("T")[0]
        }).onConflictDoNothing();
      } catch (e) {
        logger.warn("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0437\u0434\u0430\u0442\u044C \u0441\u0442\u0440\u043E\u043A\u0443 couples (\u043D\u0435 \u0431\u043B\u043E\u043A\u0435\u0440)", { key }, e);
      }
    }
    if (updatedMe2 && updatedPartner2) {
      const key = [cleanMe, cleanPartner].sort().join("_");
      const existingData = await getCoupleData(key);
      if (!existingData || !existingData.coupleProfile) {
        const initData = {
          ...existingData || {},
          coupleProfile: {
            id: "c-" + Date.now(),
            status: "ACTIVE",
            linkCode: `LOOP-${crypto7.randomInt(1e3, 1e4)}`,
            startDate: now.split("T")[0],
            city: updatedMe2.city || updatedPartner2.city || "\u041C\u043E\u0441\u043A\u0432\u0430",
            partner1: {
              id: "partner1",
              name: updatedMe2.name || cleanMe,
              login: cleanMe,
              avatar: updatedMe2.avatarEmoji || "user",
              email: "",
              gender: updatedMe2.gender,
              loveLanguage: updatedMe2.loveLanguage || "\u041F\u0440\u043E\u0439\u0434\u0438\u0442\u0435 \u0442\u0435\u0441\u0442",
              attachmentStyle: updatedMe2.attachmentStyle || "\u041F\u0440\u043E\u0439\u0434\u0438\u0442\u0435 \u0442\u0435\u0441\u0442",
              currentMood: updatedMe2.currentMood || { emoji: "calm", label: "\u0421\u043F\u043E\u043A\u043E\u0439\u043D\u043E", updatedAt: now }
            },
            partner2: {
              id: "partner2",
              name: updatedPartner2.name || cleanPartner,
              login: cleanPartner,
              avatar: updatedPartner2.avatarEmoji || "user",
              email: "",
              gender: updatedPartner2.gender,
              loveLanguage: updatedPartner2.loveLanguage || "\u041F\u0440\u043E\u0439\u0434\u0438\u0442\u0435 \u0442\u0435\u0441\u0442",
              attachmentStyle: updatedPartner2.attachmentStyle || "\u041F\u0440\u043E\u0439\u0434\u0438\u0442\u0435 \u0442\u0435\u0441\u0442",
              currentMood: updatedPartner2.currentMood || { emoji: "calm", label: "\u0421\u043F\u043E\u043A\u043E\u0439\u043D\u043E", updatedAt: now }
            },
            level: 1,
            levelName: "\u041F\u0435\u0440\u0432\u044B\u0439 \u0448\u0430\u0433",
            testsCompletedCount: 0
          }
        };
        await saveCoupleData(key, initData);
      }
    }
    return { updatedMe: updatedMe2, updatedPartner: updatedPartner2 };
  }
  let sqlSuccess = false;
  if (isSqlConfigured() && db) {
    try {
      await db.transaction(async (tx) => {
        await tx.update(users).set({ partnerLogin: cleanPartner, pairedAt: now }).where(eq5(users.login, cleanMe));
        await tx.update(users).set({ partnerLogin: cleanMe, pairedAt: now }).where(eq5(users.login, cleanPartner));
        await tx.delete(pairRequests).where(
          or3(
            and2(eq5(pairRequests.fromLogin, cleanPartner), eq5(pairRequests.toLogin, cleanMe)),
            and2(eq5(pairRequests.fromLogin, cleanMe), eq5(pairRequests.toLogin, cleanPartner))
          )
        );
      });
      sqlSuccess = true;
      logger.info("\u0422\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u044F \u0441\u0432\u044F\u0437\u044B\u0432\u0430\u043D\u0438\u044F \u043F\u0430\u0440\u044B \u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0430", {
        partner1: cleanMe,
        partner2: cleanPartner
      });
    } catch (err) {
      logger.error("\u0422\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u044F \u0441\u0432\u044F\u0437\u044B\u0432\u0430\u043D\u0438\u044F \u043F\u0430\u0440\u044B \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u043B\u0430\u0441\u044C \u043E\u0448\u0438\u0431\u043A\u043E\u0439 (\u043E\u0442\u043A\u0430\u0442)", err, {
        partner1: cleanMe,
        partner2: cleanPartner
      });
    }
  }
  logger.warn("\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u043D \u0430\u0432\u0430\u0440\u0438\u0439\u043D\u044B\u0439 \u043C\u0435\u0445\u0430\u043D\u0438\u0437\u043C \u0441\u0432\u044F\u0437\u044B\u0432\u0430\u043D\u0438\u044F \u043F\u0430\u0440\u044B \u0432 \u0444\u0430\u0439\u043B\u0435 db_store.json", {
    partner1: cleanMe,
    partner2: cleanPartner
  });
  const store = readEmergencyFile();
  store.users[cleanMe] = {
    ...store.users[cleanMe] || {},
    login: cleanMe,
    partnerLogin: cleanPartner,
    pairedAt: now
  };
  store.users[cleanPartner] = {
    ...store.users[cleanPartner] || {},
    login: cleanPartner,
    partnerLogin: cleanMe,
    pairedAt: now
  };
  if (store.pairRequests) {
    store.pairRequests = store.pairRequests.filter(
      (r) => !(r.fromLogin === cleanPartner && r.toLogin === cleanMe || r.fromLogin === cleanMe && r.toLogin === cleanPartner)
    );
  }
  writeEmergencyFile(store);
  const updatedMe = await findUserByLogin(cleanMe);
  const updatedPartner = await findUserByLogin(cleanPartner);
  if (updatedMe && updatedPartner) {
    const key = [cleanMe, cleanPartner].sort().join("_");
    if (updatedMe.id && updatedPartner.id && isSqlConfigured() && db) {
      try {
        await db.insert(couples).values({
          id: key,
          user1Id: updatedMe.id,
          user2Id: updatedPartner.id,
          startDate: now.split("T")[0]
        }).onConflictDoNothing();
      } catch (e) {
        logger.warn("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0437\u0434\u0430\u0442\u044C \u0441\u0442\u0440\u043E\u043A\u0443 couples (\u043D\u0435 \u0431\u043B\u043E\u043A\u0435\u0440)", { key }, e);
      }
    }
    const existingData = await getCoupleData(key);
    if (!existingData || !existingData.coupleProfile) {
      const initData = {
        ...existingData || {},
        coupleProfile: {
          id: "c-" + Date.now(),
          status: "ACTIVE",
          linkCode: `LOOP-${crypto7.randomInt(1e3, 1e4)}`,
          startDate: now.split("T")[0],
          city: updatedMe.city || updatedPartner.city || "\u041C\u043E\u0441\u043A\u0432\u0430",
          partner1: {
            id: "partner1",
            name: updatedMe.name || cleanMe,
            login: cleanMe,
            avatar: updatedMe.avatarEmoji || "user",
            email: "",
            gender: updatedMe.gender,
            loveLanguage: updatedMe.loveLanguage || "\u041F\u0440\u043E\u0439\u0434\u0438\u0442\u0435 \u0442\u0435\u0441\u0442",
            attachmentStyle: updatedMe.attachmentStyle || "\u041F\u0440\u043E\u0439\u0434\u0438\u0442\u0435 \u0442\u0435\u0441\u0442",
            currentMood: updatedMe.currentMood || { emoji: "calm", label: "\u0421\u043F\u043E\u043A\u043E\u0439\u043D\u043E", updatedAt: now }
          },
          partner2: {
            id: "partner2",
            name: updatedPartner.name || cleanPartner,
            login: cleanPartner,
            avatar: updatedPartner.avatarEmoji || "user",
            email: "",
            gender: updatedPartner.gender,
            loveLanguage: updatedPartner.loveLanguage || "\u041F\u0440\u043E\u0439\u0434\u0438\u0442\u0435 \u0442\u0435\u0441\u0442",
            attachmentStyle: updatedPartner.attachmentStyle || "\u041F\u0440\u043E\u0439\u0434\u0438\u0442\u0435 \u0442\u0435\u0441\u0442",
            currentMood: updatedPartner.currentMood || { emoji: "calm", label: "\u0421\u043F\u043E\u043A\u043E\u0439\u043D\u043E", updatedAt: now }
          },
          level: 1,
          levelName: "\u041F\u0435\u0440\u0432\u044B\u0439 \u0448\u0430\u0433",
          testsCompletedCount: 0
        }
      };
      await saveCoupleData(key, initData);
    }
  }
  return { updatedMe, updatedPartner };
}
async function disconnectPair(cleanLogin) {
  const user = await findUserByLogin(cleanLogin);
  if (!user) {
    return { error: "\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D", status: 404 };
  }
  const partnerLogin = user.partnerLogin ? String(user.partnerLogin).toLowerCase() : null;
  if (isProd4()) {
    if (!isSqlConfigured() || !db) {
      throw new DatabaseUnavailableError();
    }
    try {
      await db.transaction(async (tx) => {
        await tx.update(users).set({ partnerLogin: null, pairedAt: null }).where(eq5(users.login, cleanLogin));
        if (partnerLogin) {
          await tx.update(users).set({ partnerLogin: null, pairedAt: null }).where(eq5(users.login, partnerLogin));
          await tx.delete(pairRequests).where(
            or3(
              and2(eq5(pairRequests.fromLogin, cleanLogin), eq5(pairRequests.toLogin, partnerLogin)),
              and2(eq5(pairRequests.fromLogin, partnerLogin), eq5(pairRequests.toLogin, cleanLogin))
            )
          );
        }
      });
      logger.info("\u0422\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u044F \u0440\u0430\u0437\u0440\u044B\u0432\u0430 \u043F\u0430\u0440\u044B \u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0430 (SQL)", {
        user: cleanLogin,
        partner: partnerLogin
      });
    } catch (err) {
      logger.error("CRITICAL: Transaction disconnectPair failed in production (fail-fast).", err, {
        user: cleanLogin,
        partner: partnerLogin
      });
      throw new DatabaseUnavailableError();
    }
    const updatedUser2 = await findUserByLogin(cleanLogin);
    return { updatedUser: updatedUser2, status: 200 };
  }
  if (isSqlConfigured() && db) {
    try {
      await db.transaction(async (tx) => {
        await tx.update(users).set({ partnerLogin: null, pairedAt: null }).where(eq5(users.login, cleanLogin));
        if (partnerLogin) {
          await tx.update(users).set({ partnerLogin: null, pairedAt: null }).where(eq5(users.login, partnerLogin));
          await tx.delete(pairRequests).where(
            or3(
              and2(eq5(pairRequests.fromLogin, cleanLogin), eq5(pairRequests.toLogin, partnerLogin)),
              and2(eq5(pairRequests.fromLogin, partnerLogin), eq5(pairRequests.toLogin, cleanLogin))
            )
          );
        }
      });
      logger.info("\u0422\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u044F \u0440\u0430\u0437\u0440\u044B\u0432\u0430 \u043F\u0430\u0440\u044B \u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0430", {
        user: cleanLogin,
        partner: partnerLogin
      });
    } catch (err) {
      logger.error("\u0422\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u044F \u0440\u0430\u0437\u0440\u044B\u0432\u0430 \u043F\u0430\u0440\u044B \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u043B\u0430\u0441\u044C \u043E\u0448\u0438\u0431\u043A\u043E\u0439 (\u043E\u0442\u043A\u0430\u0442)", err, {
        user: cleanLogin,
        partner: partnerLogin
      });
    }
  }
  logger.warn("\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u043D \u0430\u0432\u0430\u0440\u0438\u0439\u043D\u044B\u0439 \u043C\u0435\u0445\u0430\u043D\u0438\u0437\u043C \u0440\u0430\u0437\u0440\u044B\u0432\u0430 \u043F\u0430\u0440\u044B \u0432 \u0444\u0430\u0439\u043B\u0435 db_store.json", {
    user: cleanLogin,
    partner: partnerLogin
  });
  const store = readEmergencyFile();
  if (store.users[cleanLogin]) {
    store.users[cleanLogin] = { ...store.users[cleanLogin], partnerLogin: null, pairedAt: null };
  }
  if (partnerLogin && store.users[partnerLogin]) {
    store.users[partnerLogin] = { ...store.users[partnerLogin], partnerLogin: null, pairedAt: null };
  }
  if (store.pairRequests && partnerLogin) {
    store.pairRequests = store.pairRequests.filter(
      (r) => !(r.fromLogin === cleanLogin && r.toLogin === partnerLogin || r.fromLogin === partnerLogin && r.toLogin === cleanLogin)
    );
  }
  writeEmergencyFile(store);
  const updatedUser = await findUserByLogin(cleanLogin);
  return { updatedUser, status: 200 };
}
async function createPairRequest(fromUser, toUser) {
  const cleanFrom = fromUser.login.toLowerCase();
  const cleanTo = toUser.login.toLowerCase();
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const reqId = crypto7.randomUUID();
  const reqObj = {
    id: reqId,
    fromLogin: cleanFrom,
    fromName: fromUser.name || cleanFrom,
    fromAvatar: fromUser.avatarEmoji || "sparkles",
    toLogin: cleanTo,
    status: "PENDING",
    createdAt: now
  };
  if (isProd4()) {
    if (!isSqlConfigured() || !db) {
      throw new DatabaseUnavailableError();
    }
    try {
      await db.transaction(async (tx) => {
        await tx.delete(pairRequests).where(
          or3(
            and2(eq5(pairRequests.fromLogin, cleanFrom), eq5(pairRequests.toLogin, cleanTo)),
            and2(eq5(pairRequests.fromLogin, cleanTo), eq5(pairRequests.toLogin, cleanFrom))
          )
        );
        await tx.insert(pairRequests).values(reqObj);
      });
      logger.info("\u0417\u0430\u043F\u0440\u043E\u0441 \u043D\u0430 \u043F\u0430\u0440\u0443 \u0441\u043E\u0437\u0434\u0430\u043D (SQL \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u044F)", { from: cleanFrom, to: cleanTo });
      return reqObj;
    } catch (err) {
      logger.error("CRITICAL: Transaction createPairRequest failed in production (fail-fast).", err, { from: cleanFrom, to: cleanTo });
      throw new DatabaseUnavailableError();
    }
  }
  if (isSqlConfigured() && db) {
    try {
      await db.transaction(async (tx) => {
        await tx.delete(pairRequests).where(
          or3(
            and2(eq5(pairRequests.fromLogin, cleanFrom), eq5(pairRequests.toLogin, cleanTo)),
            and2(eq5(pairRequests.fromLogin, cleanTo), eq5(pairRequests.toLogin, cleanFrom))
          )
        );
        await tx.insert(pairRequests).values(reqObj);
      });
      logger.info("\u0417\u0430\u043F\u0440\u043E\u0441 \u043D\u0430 \u043F\u0430\u0440\u0443 \u0441\u043E\u0437\u0434\u0430\u043D (SQL \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u044F)", { from: cleanFrom, to: cleanTo });
    } catch (err) {
      logger.error("\u0421\u0431\u043E\u0439 \u0441\u043E\u0437\u0434\u0430\u043D\u0438\u044F \u0437\u0430\u043F\u0440\u043E\u0441\u0430 \u043D\u0430 \u043F\u0430\u0440\u0443 \u0432 SQL", err, { from: cleanFrom, to: cleanTo });
    }
  }
  logger.warn("\u0417\u0430\u043F\u0440\u043E\u0441 \u043D\u0430 \u043F\u0430\u0440\u0443 \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D \u0432 \u0430\u0432\u0430\u0440\u0438\u0439\u043D\u043E\u0435 \u0445\u0440\u0430\u043D\u0438\u043B\u0438\u0449\u0435 JSON", { from: cleanFrom, to: cleanTo });
  const store = readEmergencyFile();
  if (!store.pairRequests) store.pairRequests = [];
  store.pairRequests = store.pairRequests.filter(
    (r) => !(r.fromLogin === cleanFrom && r.toLogin === cleanTo || r.fromLogin === cleanTo && r.toLogin === cleanFrom)
  );
  store.pairRequests.push(reqObj);
  writeEmergencyFile(store);
  return reqObj;
}
var isProd4;
var init_pairService = __esm({
  "src/server/services/pairService.ts"() {
    "use strict";
    init_client();
    init_schema();
    init_logger();
    init_storageService();
    init_errors();
    isProd4 = () => process.env.NODE_ENV === "production";
  }
});

// src/server/shared/middleware/testSuiteGate.ts
function isTestSuiteAllowed(value) {
  const secret = (process.env.TEST_SUITE_SECRET || "").trim();
  if (secret) return value === secret;
  return process.env.NODE_ENV !== "production" && value === "true";
}

// src/server/app.ts
init_client();
init_schema();
import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import { sql as sql6 } from "drizzle-orm";

// src/server/core/config.ts
init_logger();
import crypto2 from "crypto";
import dotenv from "dotenv";
dotenv.config();
var EPHEMERAL_DEV_JWT_SECRET = crypto2.randomBytes(32).toString("hex");
function parseAllowedOrigins() {
  const custom = process.env.ALLOWED_ORIGINS;
  if (custom) {
    return custom.split(",").map((o) => o.trim()).filter(Boolean);
  }
  return [
    "http://localhost:3000",
    "http://localhost:5173"
  ];
}
function loadConfig() {
  const port = 3e3;
  const nodeEnv = process.env.NODE_ENV || "development";
  const isProd9 = nodeEnv === "production";
  let jwtSecret = process.env.JWT_SECRET;
  if (isProd9) {
    if (!jwtSecret || jwtSecret === "loop_secret_fallback_12345" || jwtSecret.trim() === "") {
      logger.error("\u041A\u0420\u0418\u0422\u0418\u0427\u041D\u041E: JWT_SECRET \u043D\u0435 \u0437\u0430\u0434\u0430\u043D \u0432 \u043F\u0440\u043E\u0434\u0430\u043A\u0448\u0435\u043D\u0435 \u2014 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435 \u043E\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u043E (fail-fast), \u0447\u0442\u043E\u0431\u044B \u043D\u0435 \u043F\u043E\u0434\u043F\u0438\u0441\u044B\u0432\u0430\u0442\u044C \u0442\u043E\u043A\u0435\u043D\u044B \u043F\u0443\u0431\u043B\u0438\u0447\u043D\u044B\u043C \u043A\u043B\u044E\u0447\u043E\u043C.");
      throw new Error("JWT_SECRET is required in production");
    }
    const hasDb = Boolean(
      process.env.DATABASE_URL?.trim() || process.env.NEON_DATABASE_URL?.trim() || process.env.MY_DATABASE_URL?.trim() || process.env.SQL_HOST?.trim()
    );
    if (!hasDb) {
      logger.warn("\u0412\u041D\u0418\u041C\u0410\u041D\u0418\u0415: \u041F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u0430\u044F DATABASE_URL / NEON_DATABASE_URL \u043E\u0442\u0441\u0443\u0442\u0441\u0442\u0432\u0443\u0435\u0442 \u0432 \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u044B\u0445 \u043E\u043A\u0440\u0443\u0436\u0435\u043D\u0438\u044F Vercel. \u0414\u043E\u0431\u0430\u0432\u044C\u0442\u0435 \u0441\u0442\u0440\u043E\u043A\u0443 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u044F \u043A Neon PostgreSQL \u0432 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430\u0445 \u043F\u0440\u043E\u0435\u043A\u0442\u0430 Vercel.");
    }
  } else {
    if (!jwtSecret || jwtSecret.trim() === "") {
      logger.warn("JWT_SECRET is missing from environment. Generated an ephemeral in-memory secret for this process (set JWT_SECRET in .env for persistent sessions).");
      jwtSecret = EPHEMERAL_DEV_JWT_SECRET;
    }
  }
  const GROQ_API_KEY = process.env.GROQ_API_KEY;
  if (!GROQ_API_KEY) {
    logger.warn("GROQ_API_KEY is not configured in .env. AI psychologist (Sova) will return 503.");
  }
  return {
    port,
    nodeEnv,
    jwtSecret,
    groqApiKey: GROQ_API_KEY,
    geminiApiKey: process.env.GEMINI_API_KEY,
    allowedOrigins: parseAllowedOrigins()
  };
}
var config = loadConfig();

// src/server/shared/utils/logger.ts
init_logger();

// src/server/modules/chat/chat.service.ts
init_client();
init_schema();
import { eq as eq2 } from "drizzle-orm";
import crypto4 from "crypto";
init_storageService();

// src/server/services/aiService.ts
init_client();
init_schema();
init_logger();
init_storageService();
import { GoogleGenAI } from "@google/genai";
import crypto3 from "crypto";
var GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
var GROQ_MODEL_NAME = "qwen/qwen3.8-27b";
var DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";
var getGeminiModelName = () => process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
async function callGeminiChat(messages) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  const systemParts = [];
  const contents = [];
  for (const m of messages) {
    const text2 = String(m.content || "").trim();
    if (!text2) continue;
    if (m.role === "system") {
      systemParts.push(text2);
    } else {
      contents.push({
        role: m.role === "assistant" || m.role === "model" ? "model" : "user",
        parts: [{ text: text2 }]
      });
    }
  }
  if (contents.length === 0) {
    contents.push({ role: "user", parts: [{ text: "\u041F\u0440\u0438\u0432\u0435\u0442" }] });
  }
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } }
  });
  const modelName = getGeminiModelName();
  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents,
      config: {
        ...systemParts.length > 0 ? { systemInstruction: systemParts.join("\n\n") } : {},
        temperature: 0.5,
        maxOutputTokens: 700
      }
    });
    const text2 = response.text?.trim();
    if (text2) {
      logger.info(`\u041E\u0442\u0432\u0435\u0442 Gemini \u0443\u0441\u043F\u0435\u0448\u043D\u043E \u043F\u043E\u043B\u0443\u0447\u0435\u043D (\u043C\u043E\u0434\u0435\u043B\u044C: ${modelName})`);
      return text2;
    }
  } catch (err) {
    logger.warn(`[Gemini API Exception] \u043C\u043E\u0434\u0435\u043B\u044C ${modelName}:`, void 0, err);
  }
  return null;
}
async function callGroqApi(messages) {
  const GROQ_API_KEY = process.env.GROQ_API_KEY;
  if (!GROQ_API_KEY) return null;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const response = await fetch(GROQ_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${GROQ_API_KEY}`
        },
        body: JSON.stringify({
          messages,
          model: GROQ_MODEL_NAME,
          temperature: 0.5,
          max_tokens: 650,
          stream: false
        })
      });
      if (response.ok) {
        const data = await response.json();
        const content = data.choices?.[0]?.message?.content;
        if (content) {
          logger.info(`\u041E\u0442\u0432\u0435\u0442 Groq \u0443\u0441\u043F\u0435\u0448\u043D\u043E \u043F\u043E\u043B\u0443\u0447\u0435\u043D (\u043C\u043E\u0434\u0435\u043B\u044C: ${GROQ_MODEL_NAME})`);
          return content;
        }
      }
      const errText = await response.text();
      logger.warn(`Groq ${GROQ_MODEL_NAME} \u0441\u0442\u0430\u0442\u0443\u0441 ${response.status} (\u043F\u043E\u043F\u044B\u0442\u043A\u0430 ${attempt}/2): ${errText.slice(0, 150)}`);
      if (attempt === 1 && (response.status === 429 || response.status >= 500)) {
        await new Promise((r) => setTimeout(r, 700));
        continue;
      }
    } catch (err) {
      logger.warn(`[Groq API Exception] \u043F\u043E\u043F\u044B\u0442\u043A\u0430 ${attempt}/2:`, void 0, err);
      if (attempt === 1) {
        await new Promise((r) => setTimeout(r, 700));
      }
    }
  }
  return null;
}
async function callAIChatDetailed(messages) {
  if (!process.env.GEMINI_API_KEY && !process.env.GROQ_API_KEY) {
    logger.warn("GEMINI_API_KEY \u0438 GROQ_API_KEY \u043D\u0435 \u0437\u0430\u0434\u0430\u043D\u044B \u0432 \u043E\u043A\u0440\u0443\u0436\u0435\u043D\u0438\u0438");
    return {
      reply: "\u042F \u0440\u044F\u0434\u043E\u043C \u0438 \u0433\u043E\u0442\u043E\u0432\u0430 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0430\u0442\u044C \u0432\u0430\u0448\u0443 \u043F\u0430\u0440\u0443! \u041D\u0430\u0441\u0442\u0440\u043E\u0439\u0442\u0435 GEMINI_API_KEY \u0438\u043B\u0438 GROQ_API_KEY \u043D\u0430 \u0441\u0435\u0440\u0432\u0435\u0440\u0435, \u0447\u0442\u043E\u0431\u044B \u0432\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0433\u043B\u0443\u0431\u043E\u043A\u0438\u0439 \u043F\u0441\u0438\u0445\u043E\u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u0430\u043D\u0430\u043B\u0438\u0437. \u{1F989}",
      provider: "fallback"
    };
  }
  const geminiReply = await callGeminiChat(messages);
  if (geminiReply) {
    return { reply: geminiReply, provider: "gemini" };
  }
  const groqReply = await callGroqApi(messages);
  if (groqReply) {
    return { reply: groqReply, provider: "groq" };
  }
  return {
    reply: "\u042F \u0441\u0435\u0439\u0447\u0430\u0441 \u0432\u043D\u0438\u043C\u0430\u0442\u0435\u043B\u044C\u043D\u043E \u043E\u0431\u0434\u0443\u043C\u044B\u0432\u0430\u044E \u0432\u0430\u0448\u0438 \u0441\u043B\u043E\u0432\u0430 \u0438 \u0441\u043E\u043D\u0430\u0441\u0442\u0440\u0430\u0438\u0432\u0430\u044E\u0441\u044C \u0441 \u0430\u0442\u043C\u043E\u0441\u0444\u0435\u0440\u043E\u0439 \u0432\u0430\u0448\u0435\u0439 \u043F\u0430\u0440\u044B. \u0417\u0430\u0434\u0430\u0439\u0442\u0435 \u043C\u043D\u0435 \u0432\u043E\u043F\u0440\u043E\u0441 \u0435\u0449\u0451 \u0440\u0430\u0437 \u0447\u0435\u0440\u0435\u0437 \u043F\u043E\u043B\u043C\u0438\u043D\u0443\u0442\u044B \u0438\u043B\u0438 \u043F\u043E\u0434\u0435\u043B\u0438\u0442\u0435\u0441\u044C, \u0447\u0442\u043E \u0438\u043C\u0435\u043D\u043D\u043E \u0432\u044B \u0441\u0435\u0439\u0447\u0430\u0441 \u0447\u0443\u0432\u0441\u0442\u0432\u0443\u0435\u0442\u0435 \u2014 \u044F \u0440\u044F\u0434\u043E\u043C \u0438 \u0441\u043B\u0443\u0448\u0430\u044E \u0432\u0430\u0441. \u{1F989}\u{1F49A}",
    provider: "fallback"
  };
}
async function callGroqChat(messages) {
  const result = await callAIChatDetailed(messages);
  return result.reply;
}
async function checkAiHealth() {
  if (process.env.GEMINI_API_KEY) {
    const modelName = getGeminiModelName();
    const reply = await callGeminiChat([{ role: "user", content: "ping" }]);
    if (reply) {
      return { ok: true, provider: `gemini (${modelName})` };
    }
  }
  if (process.env.GROQ_API_KEY) {
    try {
      const response = await fetch(GROQ_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`
        },
        body: JSON.stringify({
          messages: [{ role: "user", content: "ping" }],
          model: GROQ_MODEL_NAME,
          max_tokens: 10
        })
      });
      if (response.ok) {
        const data = await response.json();
        if (data.choices?.[0]?.message?.content) {
          return { ok: true, provider: data.model || GROQ_MODEL_NAME };
        }
      }
      return { ok: false, message: "AI upstream returned error", upstreamStatus: response.status };
    } catch {
      return { ok: false, message: "Network error reaching AI provider" };
    }
  }
  return { ok: false, message: "Neither GEMINI_API_KEY nor GROQ_API_KEY is configured" };
}
async function saveAIMessageToDb(userLogin, prompt, reply) {
  if (!userLogin) return;
  const cleanLogin = String(userLogin).trim().toLowerCase().replace(/^@/, "");
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const userMsg = {
    id: crypto3.randomUUID(),
    coupleId: `ai_${cleanLogin}`,
    senderLogin: cleanLogin,
    role: "partner1",
    content: prompt,
    isRead: true,
    createdAt: now
  };
  const aiMsg = {
    id: crypto3.randomUUID(),
    coupleId: `ai_${cleanLogin}`,
    senderLogin: "ai_owl",
    role: "ai",
    content: reply,
    isRead: true,
    createdAt: new Date(Date.now() + 100).toISOString()
  };
  if (isSqlConfigured() && db) {
    try {
      await db.insert(chatMessages).values([userMsg, aiMsg]);
      return;
    } catch (err) {
      logger.error("\u0421\u0431\u043E\u0439 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u044F \u0418\u0418-\u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0439 \u0432 PostgreSQL", err, { login: cleanLogin });
    }
  }
  const store = readEmergencyFile();
  if (!store.chatMessages) store.chatMessages = [];
  store.chatMessages.push(userMsg, aiMsg);
  writeEmergencyFile(store);
}

// src/server/modules/chat/chat.service.ts
init_errors();
var isProd3 = () => process.env.NODE_ENV === "production";
async function getCoupleChatMessages(coupleId) {
  if (isProd3()) {
    if (!isSqlConfigured() || !db) {
      throw new DatabaseUnavailableError();
    }
    try {
      const msgs2 = await db.select().from(chatMessages).where(eq2(chatMessages.coupleId, coupleId)).orderBy(chatMessages.createdAt).limit(150);
      return msgs2;
    } catch (err) {
      logger.error("\u0421\u0431\u043E\u0439 \u0447\u0442\u0435\u043D\u0438\u044F \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0439 \u0447\u0430\u0442\u0430 \u0438\u0437 SQL \u0432 production (fail-fast)", err, { coupleId });
      throw new DatabaseUnavailableError();
    }
  }
  if (isSqlConfigured() && db) {
    try {
      const msgs2 = await db.select().from(chatMessages).where(eq2(chatMessages.coupleId, coupleId)).orderBy(chatMessages.createdAt).limit(150);
      return msgs2;
    } catch (err) {
      logger.warn("\u0421\u0431\u043E\u0439 \u0447\u0442\u0435\u043D\u0438\u044F \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0439 \u0447\u0430\u0442\u0430 \u0438\u0437 SQL, \u0447\u0442\u0435\u043D\u0438\u0435 \u0438\u0437 \u0444\u0430\u0439\u043B\u0430", { coupleId }, err);
    }
  }
  const store = readEmergencyFile();
  const msgs = (store.chatMessages || []).filter((m) => m.coupleId === coupleId).sort((a, b) => a.createdAt > b.createdAt ? 1 : -1).slice(-150);
  return msgs;
}
async function saveChatMessage(params) {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const msg = {
    id: crypto4.randomUUID(),
    coupleId: params.coupleId,
    senderLogin: params.senderLogin,
    role: params.role || "partner1",
    content: params.content,
    isRead: false,
    createdAt: now
  };
  if (isProd3()) {
    if (!isSqlConfigured() || !db) {
      throw new DatabaseUnavailableError();
    }
    try {
      await db.insert(chatMessages).values(msg);
      return msg;
    } catch (err) {
      logger.error("\u0421\u0431\u043E\u0439 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u044F \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F \u0447\u0430\u0442\u0430 \u0432 SQL \u0432 production (fail-fast)", err, { coupleId: params.coupleId });
      throw new DatabaseUnavailableError();
    }
  }
  if (isSqlConfigured() && db) {
    try {
      await db.insert(chatMessages).values(msg);
      return msg;
    } catch (err) {
      logger.warn("\u0421\u0431\u043E\u0439 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u044F \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F \u0447\u0430\u0442\u0430 \u0432 SQL, \u0437\u0430\u043F\u0438\u0441\u044C \u0432 \u0444\u0430\u0439\u043B", { coupleId: params.coupleId }, err);
    }
  }
  const store = readEmergencyFile();
  if (!store.chatMessages) store.chatMessages = [];
  store.chatMessages.push(msg);
  writeEmergencyFile(store);
  return msg;
}
async function getAIMessages(login) {
  const aiCoupleId = `ai_${login}`;
  if (isProd3()) {
    if (!isSqlConfigured() || !db) {
      throw new DatabaseUnavailableError();
    }
    try {
      const msgs2 = await db.select().from(chatMessages).where(eq2(chatMessages.coupleId, aiCoupleId)).orderBy(chatMessages.createdAt).limit(100);
      return msgs2;
    } catch (err) {
      logger.error("\u0421\u0431\u043E\u0439 \u0447\u0442\u0435\u043D\u0438\u044F \u0438\u0441\u0442\u043E\u0440\u0438\u0438 \u0418\u0418 \u0438\u0437 SQL \u0432 production (fail-fast)", err, { login });
      throw new DatabaseUnavailableError();
    }
  }
  if (isSqlConfigured() && db) {
    try {
      const msgs2 = await db.select().from(chatMessages).where(eq2(chatMessages.coupleId, aiCoupleId)).orderBy(chatMessages.createdAt).limit(100);
      return msgs2;
    } catch (err) {
      logger.warn("\u0421\u0431\u043E\u0439 \u0447\u0442\u0435\u043D\u0438\u044F \u0438\u0441\u0442\u043E\u0440\u0438\u0438 \u0418\u0418 \u0438\u0437 SQL, \u0447\u0442\u0435\u043D\u0438\u0435 \u0438\u0437 \u0444\u0430\u0439\u043B\u0430", { login }, err);
    }
  }
  const store = readEmergencyFile();
  const msgs = (store.chatMessages || []).filter((m) => m.coupleId === aiCoupleId).sort((a, b) => a.createdAt > b.createdAt ? 1 : -1).slice(-100);
  return msgs;
}

// src/server/shared/middleware/errorHandler.ts
init_errors();
function errorHandler(err, req, res, next) {
  logger.error("\u041D\u0435\u043E\u0431\u0440\u0430\u0431\u043E\u0442\u0430\u043D\u043D\u0430\u044F \u043E\u0448\u0438\u0431\u043A\u0430 API", err, { path: req.path, method: req.method });
  if (isDatabaseError(err) || process.env.NODE_ENV === "production" && isDatabaseError(err)) {
    return res.status(503).json({
      error: "\u0421\u0435\u0440\u0432\u0438\u0441 \u0432\u0440\u0435\u043C\u0435\u043D\u043D\u043E \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D, \u043F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0447\u0435\u0440\u0435\u0437 \u043C\u0438\u043D\u0443\u0442\u0443",
      code: "DB_UNAVAILABLE"
    });
  }
  const statusCode = err.statusCode || err.status || 500;
  const message = statusCode >= 500 ? "\u0412\u043D\u0443\u0442\u0440\u0435\u043D\u043D\u044F\u044F \u043E\u0448\u0438\u0431\u043A\u0430 \u0441\u0435\u0440\u0432\u0435\u0440\u0430" : err.message || "\u0412\u043D\u0443\u0442\u0440\u0435\u043D\u043D\u044F\u044F \u043E\u0448\u0438\u0431\u043A\u0430 \u0441\u0435\u0440\u0432\u0435\u0440\u0430";
  const fallbackCode = statusCode === 400 ? "BAD_REQUEST" : statusCode === 401 ? "UNAUTHORIZED" : statusCode === 403 ? "FORBIDDEN" : statusCode === 404 ? "NOT_FOUND" : statusCode === 409 ? "CONFLICT" : statusCode === 422 ? "UNPROCESSABLE_ENTITY" : "INTERNAL_ERROR";
  return res.status(statusCode).json({
    error: message,
    code: err.code || fallbackCode
  });
}

// src/server/shared/middleware/rateLimiter.ts
import rateLimit from "express-rate-limit";
var isTestEnvironment = (req) => process.env.NODE_ENV === "test" || isTestSuiteAllowed(req.headers["x-test-suite"]);
var registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1e3,
  // 1 hour
  max: 30,
  // Allows multiple accounts on shared home Wi-Fi / campus networks
  standardHeaders: true,
  legacyHeaders: false,
  skip: isTestEnvironment,
  handler: (req, res) => {
    logger.security("\u041F\u0440\u0435\u0432\u044B\u0448\u0435\u043D \u043B\u0438\u043C\u0438\u0442 \u0440\u0435\u0433\u0438\u0441\u0442\u0440\u0430\u0446\u0438\u0438", {
      ip: req.ip,
      path: req.originalUrl
    });
    res.status(429).json({
      error: "\u0421\u043B\u0438\u0448\u043A\u043E\u043C \u043C\u043D\u043E\u0433\u043E \u043F\u043E\u043F\u044B\u0442\u043E\u043A \u0440\u0435\u0433\u0438\u0441\u0442\u0440\u0430\u0446\u0438\u0438. \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0447\u0435\u0440\u0435\u0437 \u0447\u0430\u0441."
    });
  }
});
var loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1e3,
  // 15 minutes
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  skip: isTestEnvironment,
  handler: (req, res) => {
    logger.security("\u041F\u0440\u0435\u0432\u044B\u0448\u0435\u043D \u043B\u0438\u043C\u0438\u0442 \u043F\u043E\u043F\u044B\u0442\u043E\u043A \u0432\u0445\u043E\u0434\u0430", {
      ip: req.ip,
      path: req.originalUrl
    });
    res.status(429).json({
      error: "\u0421\u043B\u0438\u0448\u043A\u043E\u043C \u043C\u043D\u043E\u0433\u043E \u043F\u043E\u043F\u044B\u0442\u043E\u043A \u0432\u0445\u043E\u0434\u0430. \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0447\u0435\u0440\u0435\u0437 15 \u043C\u0438\u043D\u0443\u0442."
    });
  }
});
var aiLimiter = rateLimit({
  windowMs: 60 * 1e3,
  // 1 minute
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  skip: isTestEnvironment,
  handler: (req, res) => {
    logger.security("\u041F\u0440\u0435\u0432\u044B\u0448\u0435\u043D \u043B\u0438\u043C\u0438\u0442 \u0437\u0430\u043F\u0440\u043E\u0441\u043E\u0432 \u043A \u0418\u0418", {
      ip: req.ip,
      path: req.originalUrl
    });
    res.status(429).json({
      error: "\u0421\u043B\u0438\u0448\u043A\u043E\u043C \u043C\u043D\u043E\u0433\u043E \u0437\u0430\u043F\u0440\u043E\u0441\u043E\u0432 \u043A \u0418\u0418-\u043F\u0441\u0438\u0445\u043E\u043B\u043E\u0433\u0443. \u041F\u043E\u0436\u0430\u043B\u0443\u0439\u0441\u0442\u0430, \u0441\u0434\u0435\u043B\u0430\u0439\u0442\u0435 \u043D\u0435\u0431\u043E\u043B\u044C\u0448\u0443\u044E \u043F\u0430\u0443\u0437\u0443."
    });
  }
});
var pairLimiter = rateLimit({
  windowMs: 60 * 60 * 1e3,
  // 1 hour
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  skip: isTestEnvironment,
  handler: (req, res) => {
    logger.security("\u041F\u0440\u0435\u0432\u044B\u0448\u0435\u043D \u043B\u0438\u043C\u0438\u0442 \u043F\u0430\u0440\u043D\u044B\u0445 \u043E\u043F\u0435\u0440\u0430\u0446\u0438\u0439", {
      ip: req.ip,
      path: req.originalUrl
    });
    res.status(429).json({
      error: "\u0421\u043B\u0438\u0448\u043A\u043E\u043C \u043C\u043D\u043E\u0433\u043E \u0437\u0430\u043F\u0440\u043E\u0441\u043E\u0432 \u043D\u0430 \u0441\u043E\u0435\u0434\u0438\u043D\u0435\u043D\u0438\u0435. \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u043F\u043E\u0437\u0436\u0435."
    });
  }
});
var photoUploadLimiter = rateLimit({
  windowMs: 60 * 1e3,
  // 1 minute
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip: isTestEnvironment,
  handler: (req, res) => {
    logger.security("\u041F\u0440\u0435\u0432\u044B\u0448\u0435\u043D \u043B\u0438\u043C\u0438\u0442 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438 \u0444\u043E\u0442\u043E", {
      ip: req.ip,
      path: req.originalUrl
    });
    res.status(429).json({
      error: "\u0421\u043B\u0438\u0448\u043A\u043E\u043C \u0447\u0430\u0441\u0442\u0430\u044F \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u0444\u043E\u0442\u043E\u0433\u0440\u0430\u0444\u0438\u0439. \u041F\u043E\u0436\u0430\u043B\u0443\u0439\u0441\u0442\u0430, \u043F\u043E\u0434\u043E\u0436\u0434\u0438\u0442\u0435 \u043C\u0438\u043D\u0443\u0442\u0443."
    });
  }
});
var errorLogLimiter = rateLimit({
  windowMs: 60 * 1e3,
  // 1 minute
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip: isTestEnvironment,
  handler: (_req, res) => {
    res.status(429).json({ error: "Too many error reports" });
  }
});

// src/server/app.ts
init_storageService();

// src/server/modules/auth/auth.routes.ts
import { Router } from "express";

// src/server/shared/middleware/validation.ts
function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const issues = result.error.issues.map((i) => ({
        field: i.path.join("."),
        message: i.message
      }));
      return res.status(400).json({
        error: "\u041E\u0448\u0438\u0431\u043A\u0430 \u0432\u0430\u043B\u0438\u0434\u0430\u0446\u0438\u0438 \u0432\u0445\u043E\u0434\u043D\u044B\u0445 \u0434\u0430\u043D\u043D\u044B\u0445",
        code: "VALIDATION_ERROR",
        details: issues
      });
    }
    req.body = result.data;
    next();
  };
}

// src/server/shared/middleware/auth.middleware.ts
import jwt from "jsonwebtoken";

// src/server/shared/utils/sse.ts
var recentTouches = [];
var sseClients = /* @__PURE__ */ new Map();
function registerSSEClient(login, res) {
  const cleanLogin = login.toLowerCase().replace(/^@/, "");
  if (!sseClients.has(cleanLogin)) {
    sseClients.set(cleanLogin, []);
  }
  sseClients.get(cleanLogin).push(res);
}
function removeSSEClient(login, res) {
  const cleanLogin = login.toLowerCase().replace(/^@/, "");
  const clients = sseClients.get(cleanLogin);
  if (clients) {
    const idx = clients.indexOf(res);
    if (idx !== -1) clients.splice(idx, 1);
    if (clients.length === 0) sseClients.delete(cleanLogin);
  }
}
function sendSSEEventToUser(login, eventType, payload) {
  const cleanLogin = login.toLowerCase().replace(/^@/, "");
  const clients = sseClients.get(cleanLogin);
  if (clients && clients.length > 0) {
    const data = `event: ${eventType}
data: ${JSON.stringify(payload)}

`;
    clients.forEach((res) => {
      try {
        res.write(data);
      } catch (err) {
      }
    });
  }
}

// src/server/modules/realtime/realtime.service.ts
init_client();
init_schema();
init_storageService();
import { eq as eq4, or as or2, and, gt, desc } from "drizzle-orm";

// src/server/services/pushService.ts
init_client();
init_schema();
init_logger();
import webpush from "web-push";
import crypto5 from "crypto";
import { sql as sql2, eq as eq3 } from "drizzle-orm";
var VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY;
var VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;
var VAPID_SUBJECT = process.env.VAPID_SUBJECT || "mailto:support@loopapp.io";
var isVapidReady = false;
if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  try {
    webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
    isVapidReady = true;
    logger.info("Web Push (VAPID) \u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0438\u043D\u0438\u0446\u0438\u0430\u043B\u0438\u0437\u0438\u0440\u043E\u0432\u0430\u043D \u0432 pushService");
  } catch (err) {
    logger.warn("\u041E\u0448\u0438\u0431\u043A\u0430 \u0438\u043D\u0438\u0446\u0438\u0430\u043B\u0438\u0437\u0430\u0446\u0438\u0438 Web Push VAPID \u0432 pushService:", void 0, err);
  }
} else {
  logger.info("VAPID \u043A\u043B\u044E\u0447\u0438 \u043D\u0435 \u0437\u0430\u0434\u0430\u043D\u044B \u0432 .env, pushService \u0440\u0430\u0431\u043E\u0442\u0430\u0435\u0442 \u0432 \u0440\u0435\u0436\u0438\u043C\u0435 \u0437\u0430\u0433\u043B\u0443\u0448\u043A\u0438");
}
function getVapidPublicKey() {
  return VAPID_PUBLIC_KEY || null;
}
var memorySubscriptions = [];
async function savePushSubscription(params) {
  const cleanLogin = String(params.userLogin || "").toLowerCase().replace(/^@/, "").trim();
  if (!cleanLogin || !params.subscription) return;
  const endpoint = params.subscription.endpoint;
  const subId = crypto5.randomUUID();
  if (isSqlConfigured() && db) {
    try {
      if (endpoint) {
        await db.delete(pushSubscriptions).where(
          sql2`LOWER(${pushSubscriptions.userLogin}) = ${cleanLogin} AND ${pushSubscriptions.subscription}->>'endpoint' = ${endpoint}`
        );
      }
      await db.insert(pushSubscriptions).values({
        id: subId,
        userLogin: cleanLogin,
        coupleId: params.coupleId || null,
        subscription: params.subscription
      });
      logger.info("Push-\u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0430 \u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0430 \u0432 Neon DB", { userLogin: cleanLogin });
      return;
    } catch (err) {
      logger.warn("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C push-\u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0443 \u0432 Neon DB, \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u0435 \u0432 \u043F\u0430\u043C\u044F\u0442\u044C", { userLogin: cleanLogin }, err);
    }
  }
  const existingIdx = memorySubscriptions.findIndex(
    (s) => s.userLogin === cleanLogin && s.subscription?.endpoint === endpoint
  );
  if (existingIdx !== -1) {
    memorySubscriptions[existingIdx] = {
      id: subId,
      userLogin: cleanLogin,
      coupleId: params.coupleId || void 0,
      subscription: params.subscription,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
  } else {
    memorySubscriptions.push({
      id: subId,
      userLogin: cleanLogin,
      coupleId: params.coupleId || void 0,
      subscription: params.subscription,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    });
  }
}
async function sendPushToUser(userLogin, payload) {
  const cleanLogin = String(userLogin || "").toLowerCase().replace(/^@/, "").trim();
  if (!cleanLogin || !isVapidReady) return 0;
  const notificationPayload = JSON.stringify({
    title: payload.title || "Loop",
    body: payload.body || "\u041D\u043E\u0432\u043E\u0435 \u0441\u043E\u0431\u044B\u0442\u0438\u0435 \u0432 \u0432\u0430\u0448\u0435\u0439 \u043F\u0430\u0440\u0435",
    icon: payload.icon || "/icon-192.png",
    tag: payload.tag || "loop-event",
    url: payload.url || "/"
  });
  const subsToSend = [];
  if (isSqlConfigured() && db) {
    try {
      const rows = await db.select({
        id: pushSubscriptions.id,
        subscription: pushSubscriptions.subscription
      }).from(pushSubscriptions).where(sql2`LOWER(${pushSubscriptions.userLogin}) = ${cleanLogin}`);
      for (const r of rows) {
        if (r.subscription) {
          subsToSend.push({ id: r.id, subscription: r.subscription });
        }
      }
    } catch (err) {
      logger.warn("\u041E\u0448\u0438\u0431\u043A\u0430 \u0432\u044B\u0431\u043E\u0440\u043A\u0438 push-\u043F\u043E\u0434\u043F\u0438\u0441\u043E\u043A \u0438\u0437 Neon DB", { userLogin: cleanLogin }, err);
    }
  }
  if (subsToSend.length === 0) {
    const memoryMatches = memorySubscriptions.filter((s) => s.userLogin === cleanLogin);
    for (const m of memoryMatches) {
      subsToSend.push({ id: m.id, subscription: m.subscription });
    }
  }
  if (subsToSend.length === 0) {
    return 0;
  }
  let sentCount = 0;
  const expiredIds = [];
  await Promise.allSettled(
    subsToSend.map(async ({ id, subscription }) => {
      try {
        await webpush.sendNotification(subscription, notificationPayload);
        sentCount++;
      } catch (err) {
        const statusCode = err?.statusCode;
        if (statusCode === 404 || statusCode === 410) {
          expiredIds.push(id);
        } else {
          logger.warn("\u041E\u0448\u0438\u0431\u043A\u0430 \u043E\u0442\u043F\u0440\u0430\u0432\u043A\u0438 push-\u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u044F", { userLogin: cleanLogin, statusCode, err: String(err) });
        }
      }
    })
  );
  if (expiredIds.length > 0 && isSqlConfigured() && db) {
    try {
      for (const id of expiredIds) {
        await db.delete(pushSubscriptions).where(eq3(pushSubscriptions.id, id));
      }
      logger.info("\u0423\u0434\u0430\u043B\u0435\u043D\u044B \u043D\u0435\u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0435 push-\u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0438", { count: expiredIds.length });
    } catch {
    }
  }
  return sentCount;
}

// src/server/modules/realtime/realtime.service.ts
var MAX_LAST_ACTIVE_CACHE_SIZE = 5e3;
var lastActiveCache = /* @__PURE__ */ new Map();
function pruneLastActiveCache(now = Date.now(), maxAgeMs = 5 * 60 * 1e3) {
  const expiry = now - maxAgeMs;
  for (const [key, timestamp2] of lastActiveCache.entries()) {
    if (timestamp2 < expiry) {
      lastActiveCache.delete(key);
    }
  }
  if (lastActiveCache.size >= MAX_LAST_ACTIVE_CACHE_SIZE) {
    const batchSize = Math.max(1, Math.floor(MAX_LAST_ACTIVE_CACHE_SIZE * 0.1));
    const toDelete = Math.min(
      lastActiveCache.size,
      lastActiveCache.size - MAX_LAST_ACTIVE_CACHE_SIZE + batchSize
    );
    let count2 = 0;
    for (const key of lastActiveCache.keys()) {
      if (count2++ >= toDelete) break;
      lastActiveCache.delete(key);
    }
  }
}
async function touchUserLastActive(login) {
  const cleanLogin = String(login || "").trim().toLowerCase().replace(/^@/, "");
  if (!cleanLogin) return;
  const now = Date.now();
  const lastTime = lastActiveCache.get(cleanLogin) || 0;
  if (now - lastTime < 25e3) {
    return;
  }
  if (lastActiveCache.size >= MAX_LAST_ACTIVE_CACHE_SIZE) {
    pruneLastActiveCache(now);
  }
  lastActiveCache.delete(cleanLogin);
  lastActiveCache.set(cleanLogin, now);
  const nowIso = new Date(now).toISOString();
  if (isSqlConfigured() && db) {
    try {
      await db.update(users).set({ lastActiveAt: nowIso }).where(eq4(users.login, cleanLogin));
    } catch (err) {
      logger.warn("\u041E\u0448\u0438\u0431\u043A\u0430 \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F lastActiveAt \u0432 SQL", { login: cleanLogin }, err);
    }
  }
  try {
    const store = readEmergencyFile();
    if (store.users && store.users[cleanLogin]) {
      store.users[cleanLogin].lastActiveAt = nowIso;
      writeEmergencyFile(store);
    }
  } catch {
  }
}
async function recordCoupleEvent(params) {
  const eventId = params.id || `evt-${Date.now()}-${crypto.randomUUID().replace(/-/g, "").slice(0, 5)}`;
  const nowIso = (/* @__PURE__ */ new Date()).toISOString();
  if (isSqlConfigured() && db) {
    try {
      await db.insert(coupleEvents).values({
        id: eventId,
        coupleId: params.coupleId,
        targetLogin: params.targetLogin,
        senderLogin: params.senderLogin,
        eventType: params.eventType,
        payload: params.payload,
        createdAt: nowIso
      });
    } catch (err) {
      logger.warn("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u0441\u043E\u0431\u044B\u0442\u0438\u0435 \u0432 \u0442\u0430\u0431\u043B\u0438\u0446\u0443 couple_events", void 0, err);
    }
  }
  sendSSEEventToUser(params.targetLogin, params.eventType, params.payload);
  return { id: eventId, createdAt: nowIso };
}
async function sendQuickTouch(params) {
  const sLogin = String(params.senderLogin).toLowerCase().replace(/^@/, "");
  const tLogin = String(params.targetLogin).toLowerCase().replace(/^@/, "");
  const now = Date.now();
  const tenSecondsAgo = now - 1e4;
  const existingRecent = recentTouches.find(
    (t) => t.senderLogin === sLogin && t.targetLogin === tLogin && t.actionType === params.actionType && new Date(t.createdAt).getTime() > tenSecondsAgo
  );
  if (existingRecent) {
    return {
      status: "throttled",
      throttled: true,
      message: "\u0414\u0435\u0439\u0441\u0442\u0432\u0438\u0435 \u0443\u0436\u0435 \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u043E \u043D\u0435\u0434\u0430\u0432\u043D\u043E",
      touch: existingRecent
    };
  }
  const newTouch = {
    id: `touch-${now}-${crypto.randomUUID().replace(/-/g, "").slice(0, 5)}`,
    senderLogin: sLogin,
    senderName: params.senderName || sLogin,
    targetLogin: tLogin,
    actionType: params.actionType,
    title: params.title || `${params.senderName || sLogin} \u043E\u0431\u0440\u0430\u0442\u0438\u043B(\u0430) \u043D\u0430 \u0432\u0430\u0441 \u0432\u043D\u0438\u043C\u0430\u043D\u0438\u0435`,
    subtitle: params.subtitle || "\u0422\u043E\u043B\u044C\u043A\u043E \u0447\u0442\u043E",
    icon: params.icon || "heart",
    iconBg: params.iconBg || "bg-rose-500/10",
    iconColor: params.iconColor || "text-rose-500",
    customNote: params.customNote,
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  recentTouches.unshift(newTouch);
  if (recentTouches.length > 200) recentTouches.pop();
  const coupleKey = [sLogin, tLogin].sort().join("_");
  let persistedSql = false;
  if (isSqlConfigured() && db) {
    try {
      await db.insert(coupleEvents).values({
        id: newTouch.id,
        coupleId: coupleKey,
        targetLogin: tLogin,
        senderLogin: sLogin,
        eventType: "touch",
        payload: newTouch,
        createdAt: newTouch.createdAt
      });
      persistedSql = true;
    } catch (err) {
      logger.warn("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u043F\u0438\u0441\u0430\u0442\u044C \u043A\u0430\u0441\u0430\u043D\u0438\u0435 \u0432 couple_events (PostgreSQL)", void 0, err);
    }
  }
  if (!persistedSql && process.env.NODE_ENV !== "production") {
    try {
      const store = readEmergencyFile();
      if (!store.coupleEvents) store.coupleEvents = [];
      store.coupleEvents.unshift({
        id: newTouch.id,
        coupleId: coupleKey,
        targetLogin: tLogin,
        senderLogin: sLogin,
        eventType: "touch",
        payload: newTouch,
        createdAt: newTouch.createdAt
      });
      store.coupleEvents = store.coupleEvents.slice(0, 200);
      writeEmergencyFile(store);
    } catch {
    }
  }
  sendSSEEventToUser(tLogin, "touch", newTouch);
  sendPushToUser(tLogin, {
    title: newTouch.title,
    body: newTouch.customNote || "\u041F\u0430\u0440\u0442\u043D\u0451\u0440 \u043E\u0442\u043F\u0440\u0430\u0432\u0438\u043B(\u0430) \u0432\u0430\u043C \u0442\u0451\u043F\u043B\u043E\u0435 \u043A\u0430\u0441\u0430\u043D\u0438\u0435 \u0432 Loop \u2764\uFE0F",
    icon: "/icon.svg",
    tag: `touch-${params.actionType}`,
    url: "/"
  }).catch((pushErr) => {
    logger.warn("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C Web Push \u043D\u0430 \u0443\u0441\u0442\u0440\u043E\u0439\u0441\u0442\u0432\u043E \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430:", void 0, pushErr);
  });
  logger.info("\u0411\u044B\u0441\u0442\u0440\u043E\u0435 \u043A\u0430\u0441\u0430\u043D\u0438\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u043E \u0432 \u0411\u0414 \u0438 \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u043E", {
    from: sLogin,
    to: tLogin,
    action: params.actionType
  });
  return {
    status: "dispatched",
    throttled: false,
    touch: newTouch
  };
}
async function getUserTouches(login) {
  const cleanLogin = String(login || "").toLowerCase().replace(/^@/, "");
  const byId = /* @__PURE__ */ new Map();
  if (isSqlConfigured() && db && cleanLogin) {
    try {
      const rows = await db.select().from(coupleEvents).where(
        and(
          eq4(coupleEvents.eventType, "touch"),
          or2(eq4(coupleEvents.targetLogin, cleanLogin), eq4(coupleEvents.senderLogin, cleanLogin))
        )
      ).orderBy(desc(coupleEvents.createdAt)).limit(50);
      for (const r of rows) {
        if (r.payload && typeof r.payload === "object") {
          byId.set(r.id, r.payload);
        }
      }
    } catch (err) {
      logger.warn("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u043A\u0430\u0441\u0430\u043D\u0438\u044F \u0438\u0437 couple_events", void 0, err);
    }
  }
  if (byId.size === 0 && process.env.NODE_ENV !== "production") {
    try {
      const store = readEmergencyFile();
      for (const ev of store.coupleEvents || []) {
        if (ev.eventType === "touch" && (ev.targetLogin === cleanLogin || ev.senderLogin === cleanLogin) && ev.payload) {
          byId.set(ev.id, ev.payload);
        }
      }
    } catch {
    }
  }
  for (const t of recentTouches) {
    if (t.targetLogin === cleanLogin || t.senderLogin === cleanLogin) {
      if (!byId.has(t.id)) {
        byId.set(t.id, t);
      }
    }
  }
  return Array.from(byId.values()).sort((a, b) => b.createdAt > a.createdAt ? 1 : -1).slice(0, 50);
}
async function handleHeartbeat(login) {
  const cleanLogin = String(login || "").trim().toLowerCase().replace(/^@/, "");
  const nowIso = (/* @__PURE__ */ new Date()).toISOString();
  let partnerLastActiveAt = null;
  let partnerLogin = null;
  if (cleanLogin) {
    await touchUserLastActive(cleanLogin);
    if (isSqlConfigured() && db) {
      try {
        const [currentUserRecord] = await db.select().from(users).where(eq4(users.login, cleanLogin)).limit(1);
        if (currentUserRecord?.partnerLogin) {
          partnerLogin = currentUserRecord.partnerLogin;
          const [partnerRecord] = await db.select().from(users).where(eq4(users.login, partnerLogin)).limit(1);
          if (partnerRecord?.lastActiveAt) {
            partnerLastActiveAt = partnerRecord.lastActiveAt;
          }
        }
      } catch (err) {
        logger.warn("Heartbeat error in Neon DB", void 0, err);
      }
    }
    if (!partnerLastActiveAt) {
      try {
        const store = readEmergencyFile();
        const userObj = store.users?.[cleanLogin];
        if (userObj?.partnerLogin) {
          partnerLogin = partnerLogin || userObj.partnerLogin;
          const partnerObj = store.users?.[userObj.partnerLogin.toLowerCase()];
          if (partnerObj?.lastActiveAt) {
            partnerLastActiveAt = partnerObj.lastActiveAt;
          }
        }
      } catch {
      }
    }
  }
  const isPartnerOnline = partnerLastActiveAt ? Date.now() - new Date(partnerLastActiveAt).getTime() < 18e4 : false;
  return {
    ok: true,
    timestamp: nowIso,
    login: cleanLogin,
    partnerLogin,
    partnerLastActiveAt,
    isPartnerOnline
  };
}
async function getEventsPoll(params) {
  const cleanLogin = String(params.login || "").trim().toLowerCase().replace(/^@/, "");
  const nowIso = (/* @__PURE__ */ new Date()).toISOString();
  const events = [];
  let partnerLastActiveAt = null;
  if (cleanLogin) {
    await touchUserLastActive(cleanLogin);
  }
  if (isSqlConfigured() && db && cleanLogin) {
    try {
      const [currentUserRecord] = await db.select().from(users).where(eq4(users.login, cleanLogin)).limit(1);
      if (currentUserRecord?.partnerLogin) {
        const [partnerRecord] = await db.select().from(users).where(eq4(users.login, currentUserRecord.partnerLogin)).limit(1);
        if (partnerRecord?.lastActiveAt) {
          partnerLastActiveAt = partnerRecord.lastActiveAt;
        }
      }
      const cutoffTime = params.since || new Date(Date.now() - 45e3).toISOString();
      const dbEvents = await db.select().from(coupleEvents).where(
        and(
          eq4(coupleEvents.targetLogin, cleanLogin),
          gt(coupleEvents.createdAt, cutoffTime)
        )
      ).orderBy(desc(coupleEvents.createdAt)).limit(30);
      for (const ev of dbEvents) {
        if (params.lastEventId && ev.id === params.lastEventId) continue;
        events.push({
          id: ev.id,
          type: ev.eventType,
          data: ev.payload,
          createdAt: ev.createdAt
        });
      }
    } catch (err) {
      logger.warn("Events poll error in Neon DB", void 0, err);
    }
  }
  if (!partnerLastActiveAt && cleanLogin) {
    try {
      const store = readEmergencyFile();
      const u = store.users?.[cleanLogin];
      if (u?.partnerLogin) {
        const p = store.users?.[u.partnerLogin.toLowerCase()];
        if (p?.lastActiveAt) {
          partnerLastActiveAt = p.lastActiveAt;
        }
      }
    } catch {
    }
  }
  if (events.length === 0) {
    const memoryTouches = recentTouches.filter(
      (t) => t.targetLogin === cleanLogin && (!params.lastEventId || t.id !== params.lastEventId)
    );
    for (const t of memoryTouches.slice(0, 10)) {
      events.push({
        id: t.id,
        type: "touch",
        data: t,
        createdAt: t.createdAt
      });
    }
  }
  const isPartnerOnline = partnerLastActiveAt ? Date.now() - new Date(partnerLastActiveAt).getTime() < 18e4 : false;
  return {
    events,
    touches: await getUserTouches(cleanLogin),
    partnerLastActiveAt,
    isPartnerOnline,
    serverTime: nowIso
  };
}

// src/server/shared/middleware/auth.middleware.ts
function generateToken(login) {
  return jwt.sign({ login: login.toLowerCase() }, config.jwtSecret, { expiresIn: "30d" });
}
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  let token;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  } else if (req.method === "GET" && (req.path.includes("events-stream") || req.originalUrl.includes("events-stream")) && typeof req.query?.token === "string" && req.query.token.trim().length > 0) {
    token = req.query.token.trim();
  }
  if (!token) {
    return res.status(401).json({ error: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F" });
  }
  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    const userLogin = String(decoded.login || "").toLowerCase();
    if (!userLogin) {
      return res.status(401).json({ error: "\u041D\u0435\u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439 \u0442\u043E\u043A\u0435\u043D" });
    }
    req.userLogin = userLogin;
    req.user = { login: userLogin };
    touchUserLastActive(userLogin).catch(() => {
    });
    next();
  } catch (err) {
    logger.warn("\u041E\u0448\u0438\u0431\u043A\u0430 \u0432\u0430\u043B\u0438\u0434\u0430\u0446\u0438\u0438 JWT \u0442\u043E\u043A\u0435\u043D\u0430", { ip: req.ip }, err);
    return res.status(401).json({ error: "\u0421\u0435\u0441\u0441\u0438\u044F \u0438\u0441\u0442\u0435\u043A\u043B\u0430 \u0438\u043B\u0438 \u0442\u043E\u043A\u0435\u043D \u043D\u0435\u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u0435\u043D" });
  }
}

// src/server/shared/validators/auth.validator.ts
import { z } from "zod";
var loginSchema = z.string().min(3, "\u041B\u043E\u0433\u0438\u043D \u0434\u043E\u043B\u0436\u0435\u043D \u0431\u044B\u0442\u044C \u043D\u0435 \u043A\u043E\u0440\u043E\u0447\u0435 3 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432").max(20, "\u041B\u043E\u0433\u0438\u043D \u043D\u0435 \u0434\u043E\u043B\u0436\u0435\u043D \u043F\u0440\u0435\u0432\u044B\u0448\u0430\u0442\u044C 20 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432").regex(/^[a-zA-Zа-яА-Я0-9_]+$/, "\u041B\u043E\u0433\u0438\u043D \u043C\u043E\u0436\u0435\u0442 \u0441\u043E\u0434\u0435\u0440\u0436\u0430\u0442\u044C \u0442\u043E\u043B\u044C\u043A\u043E \u0431\u0443\u043A\u0432\u044B, \u0446\u0438\u0444\u0440\u044B \u0438 _").transform((v) => v.toLowerCase().replace(/^@/, ""));
var passwordSchema = z.string().min(6, "\u041F\u0430\u0440\u043E\u043B\u044C \u0434\u043E\u043B\u0436\u0435\u043D \u0431\u044B\u0442\u044C \u043D\u0435 \u043A\u043E\u0440\u043E\u0447\u0435 6 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432").max(100, "\u041F\u0430\u0440\u043E\u043B\u044C \u0441\u043B\u0438\u0448\u043A\u043E\u043C \u0434\u043B\u0438\u043D\u043D\u044B\u0439");
var registerSchema = z.object({
  login: loginSchema,
  password: passwordSchema,
  name: z.string().min(1, "\u0418\u043C\u044F \u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u043E").max(50, "\u0418\u043C\u044F \u0441\u043B\u0438\u0448\u043A\u043E\u043C \u0434\u043B\u0438\u043D\u043D\u043E\u0435").optional(),
  gender: z.enum(["male", "female"], { message: "\u041F\u043E\u043B \u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u0435\u043D \u043F\u0440\u0438 \u0440\u0435\u0433\u0438\u0441\u0442\u0440\u0430\u0446\u0438\u0438 (male/female)" })
});
var loginRequestSchema = z.object({
  login: loginSchema,
  password: passwordSchema
});
var changePasswordSchema = z.object({
  oldPassword: z.string().min(1, "\u0421\u0442\u0430\u0440\u044B\u0439 \u043F\u0430\u0440\u043E\u043B\u044C \u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u0435\u043D"),
  newPassword: passwordSchema
});
var resetPasswordSchema = z.object({
  login: loginSchema,
  newPassword: passwordSchema,
  secretKey: z.string().optional()
});
var updateProfileSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  gender: z.enum(["male", "female"]).optional().nullable(),
  avatarEmoji: z.string().max(30).optional(),
  city: z.string().max(100).optional().nullable(),
  startDate: z.string().max(30).optional().nullable(),
  loveLanguage: z.string().max(50).optional().nullable(),
  attachmentStyle: z.string().max(50).optional().nullable(),
  currentMood: z.record(z.string(), z.unknown()).optional().nullable()
});

// src/server/modules/auth/auth.service.ts
init_schema();
init_client();
init_storageService();
import bcrypt from "bcryptjs";
import crypto6 from "crypto";

// src/server/core/types.ts
function toSafeUser(user) {
  const { passwordHash, ...safe } = user;
  return safe;
}

// src/server/modules/auth/auth.service.ts
init_errors();
var DUMMY_HASH = "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy";
async function verifyPassword(password, hash) {
  try {
    return await bcrypt.compare(password, hash);
  } catch {
    return false;
  }
}
async function registerUser(params) {
  const cleanLogin = String(params.login).trim().toLowerCase().replace(/^@/, "");
  const existing = await findUserByLogin(cleanLogin);
  if (existing) {
    throw { status: 400, message: "\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u0441 \u0442\u0430\u043A\u0438\u043C \u043B\u043E\u0433\u0438\u043D\u043E\u043C \u0443\u0436\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u0435\u0442" };
  }
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(params.password, salt);
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const userId = crypto6.randomUUID();
  const newUser = {
    id: userId,
    login: cleanLogin,
    passwordHash,
    name: params.name?.trim() || cleanLogin,
    gender: params.gender,
    avatarEmoji: "sparkles",
    partnerLogin: null,
    inviteCode: null,
    inviteCodeExpires: null,
    pairedAt: null,
    startDate: null,
    city: null,
    loveLanguage: null,
    attachmentStyle: null,
    currentMood: null,
    lastActiveAt: now,
    createdAt: now
  };
  await upsertUser(newUser);
  const token = generateToken(cleanLogin);
  logger.info("\u041D\u043E\u0432\u044B\u0439 \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0437\u0430\u0440\u0435\u0433\u0438\u0441\u0442\u0440\u0438\u0440\u043E\u0432\u0430\u043D", { login: cleanLogin });
  return {
    token,
    user: toSafeUser(newUser)
  };
}
async function loginUser(params, clientIp) {
  const cleanLogin = String(params.login).trim().toLowerCase().replace(/^@/, "");
  const user = await findUserByLogin(cleanLogin);
  if (!user) {
    await bcrypt.compare(params.password, DUMMY_HASH);
    throw { status: 401, message: "\u041D\u0435\u0432\u0435\u0440\u043D\u044B\u0439 \u043B\u043E\u0433\u0438\u043D \u0438\u043B\u0438 \u043F\u0430\u0440\u043E\u043B\u044C" };
  }
  const match = await verifyPassword(params.password, user.passwordHash);
  if (!match) {
    logger.security("\u041D\u0435\u0443\u0434\u0430\u0447\u043D\u0430\u044F \u043F\u043E\u043F\u044B\u0442\u043A\u0430 \u0432\u0445\u043E\u0434\u0430", { login: cleanLogin, ip: clientIp });
    throw { status: 401, message: "\u041D\u0435\u0432\u0435\u0440\u043D\u044B\u0439 \u043B\u043E\u0433\u0438\u043D \u0438\u043B\u0438 \u043F\u0430\u0440\u043E\u043B\u044C" };
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  user.lastActiveAt = now;
  await upsertUser(user);
  const token = generateToken(cleanLogin);
  logger.info("\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0432\u043E\u0448\u0451\u043B \u0432 \u0441\u0438\u0441\u0442\u0435\u043C\u0443", { login: cleanLogin });
  return {
    token,
    user: toSafeUser(user)
  };
}
async function getUserProfile(login) {
  const cleanLogin = String(login || "").toLowerCase().replace(/^@/, "");
  const user = await findUserByLogin(cleanLogin);
  if (!user) {
    throw { status: 404, message: "\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D" };
  }
  return toSafeUser(user);
}
async function updateUserProfile(userLogin, updates) {
  const user = await findUserByLogin(userLogin);
  if (!user) throw { status: 404, message: "\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D" };
  if (updates.name !== void 0) user.name = updates.name;
  if (updates.gender !== void 0) user.gender = updates.gender;
  if (updates.avatarEmoji !== void 0) user.avatarEmoji = updates.avatarEmoji;
  if (updates.city !== void 0) user.city = updates.city;
  if (updates.startDate !== void 0) user.startDate = updates.startDate;
  if (updates.loveLanguage !== void 0) user.loveLanguage = updates.loveLanguage;
  if (updates.attachmentStyle !== void 0) user.attachmentStyle = updates.attachmentStyle;
  if (updates.currentMood !== void 0) user.currentMood = updates.currentMood;
  user.lastActiveAt = (/* @__PURE__ */ new Date()).toISOString();
  await upsertUser(user);
  logger.info("\u041F\u0440\u043E\u0444\u0438\u043B\u044C \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D", { login: userLogin });
  return toSafeUser(user);
}
async function changeUserPassword(userLogin, oldPass, newPass) {
  const user = await findUserByLogin(userLogin);
  if (!user) throw { status: 404, message: "\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D" };
  const match = await verifyPassword(oldPass, user.passwordHash);
  if (!match) {
    throw { status: 400, message: "\u0421\u0442\u0430\u0440\u044B\u0439 \u043F\u0430\u0440\u043E\u043B\u044C \u0443\u043A\u0430\u0437\u0430\u043D \u043D\u0435\u0432\u0435\u0440\u043D\u043E" };
  }
  const salt = await bcrypt.genSalt(10);
  user.passwordHash = await bcrypt.hash(newPass, salt);
  await upsertUser(user);
  logger.info("\u041F\u0430\u0440\u043E\u043B\u044C \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F \u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0438\u0437\u043C\u0435\u043D\u0435\u043D", { login: userLogin });
}
async function resetUserPassword(login, newPass) {
  const cleanLogin = String(login).toLowerCase().replace(/^@/, "");
  const user = await findUserByLogin(cleanLogin);
  if (!user) {
    throw { status: 404, message: "\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u0441 \u0442\u0430\u043A\u0438\u043C \u043B\u043E\u0433\u0438\u043D\u043E\u043C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D" };
  }
  const salt = await bcrypt.genSalt(10);
  user.passwordHash = await bcrypt.hash(newPass, salt);
  await upsertUser(user);
  logger.info("\u041F\u0430\u0440\u043E\u043B\u044C \u0441\u0431\u0440\u043E\u0448\u0435\u043D", { login: cleanLogin });
}
async function syncAccounts(accounts) {
  for (const acc of accounts) {
    if (acc && acc.login) {
      const existing = await findUserByLogin(acc.login);
      if (!existing) {
        const now = (/* @__PURE__ */ new Date()).toISOString();
        const cleanLogin = String(acc.login).toLowerCase().replace(/^@/, "");
        const passwordHash = acc.passwordHash || await bcrypt.hash(acc.password || "password123", 10);
        await upsertUser({
          id: acc.id || crypto6.randomUUID(),
          login: cleanLogin,
          passwordHash,
          name: acc.name || cleanLogin,
          gender: acc.gender || null,
          avatarEmoji: acc.avatarEmoji || "sparkles",
          partnerLogin: acc.partnerLogin ? String(acc.partnerLogin).toLowerCase() : null,
          inviteCode: acc.inviteCode || null,
          inviteCodeExpires: acc.inviteCodeExpires || null,
          pairedAt: acc.pairedAt || null,
          startDate: acc.startDate || null,
          city: acc.city || null,
          loveLanguage: acc.loveLanguage || null,
          attachmentStyle: acc.attachmentStyle || null,
          currentMood: acc.currentMood || null,
          lastActiveAt: now,
          createdAt: acc.createdAt || now
        });
      }
    }
  }
}

// src/server/modules/auth/auth.routes.ts
var authRouter = Router();
authRouter.post("/sync", async (req, res, next) => {
  try {
    if (!isTestSuiteAllowed(req.headers["x-admin-secret"])) {
      return res.status(404).json({ error: "Not found" });
    }
    const { accounts } = req.body;
    if (!Array.isArray(accounts)) {
      return res.status(400).json({ error: "accounts must be an array" });
    }
    await syncAccounts(accounts);
    return res.json({ status: "synced" });
  } catch (err) {
    next(err);
  }
});
authRouter.post("/register", registerLimiter, validateBody(registerSchema), async (req, res, next) => {
  try {
    const { login, password, name, gender } = req.body;
    const result = await registerUser({ login, password, name, gender });
    return res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});
authRouter.post("/login", loginLimiter, validateBody(loginRequestSchema), async (req, res, next) => {
  try {
    const { login, password } = req.body;
    const result = await loginUser({ login, password }, req.ip);
    return res.json(result);
  } catch (err) {
    next(err);
  }
});
authRouter.get("/user/:login", requireAuth, async (req, res, next) => {
  try {
    const paramLogin = String(req.params.login || "").toLowerCase().replace(/^@/, "");
    const userLogin = req.user?.login;
    if (paramLogin !== userLogin) {
      return res.status(403).json({ error: "\u041D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0430 \u043A \u0447\u0443\u0436\u043E\u043C\u0443 \u043F\u0440\u043E\u0444\u0438\u043B\u044E" });
    }
    const user = await getUserProfile(paramLogin);
    return res.json({ user });
  } catch (err) {
    next(err);
  }
});
authRouter.post("/update-profile", requireAuth, validateBody(updateProfileSchema), async (req, res, next) => {
  try {
    const userLogin = req.user?.login;
    if (!userLogin) return res.status(401).json({ error: "\u041D\u0435\u0430\u0432\u0442\u043E\u0440\u0438\u0437\u043E\u0432\u0430\u043D" });
    const user = await updateUserProfile(userLogin, req.body);
    return res.json({ user });
  } catch (err) {
    next(err);
  }
});
authRouter.post("/change-password", requireAuth, validateBody(changePasswordSchema), async (req, res, next) => {
  try {
    const userLogin = req.user?.login;
    if (!userLogin) return res.status(401).json({ error: "\u041D\u0435\u0430\u0432\u0442\u043E\u0440\u0438\u0437\u043E\u0432\u0430\u043D" });
    const { oldPassword, newPassword } = req.body;
    await changeUserPassword(userLogin, oldPassword, newPassword);
    return res.json({ status: "ok", message: "\u041F\u0430\u0440\u043E\u043B\u044C \u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0438\u0437\u043C\u0435\u043D\u0451\u043D" });
  } catch (err) {
    next(err);
  }
});
authRouter.post("/reset-password", validateBody(resetPasswordSchema), async (req, res, next) => {
  try {
    const { login, newPassword } = req.body;
    const secretGate = isTestSuiteAllowed(req.body?.secretKey);
    if (!secretGate) {
      return res.status(403).json({ error: "\u0421\u0431\u0440\u043E\u0441 \u043F\u0430\u0440\u043E\u043B\u044F \u043F\u043E \u043B\u043E\u0433\u0438\u043D\u0443 \u043E\u0442\u043A\u043B\u044E\u0447\u0451\u043D \u0432 \u0446\u0435\u043B\u044F\u0445 \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u0438. \u041E\u0431\u0440\u0430\u0442\u0438\u0442\u0435\u0441\u044C \u0432 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u043A\u0443 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F." });
    }
    await resetUserPassword(login, newPassword);
    return res.json({ status: "ok", message: "\u041F\u0430\u0440\u043E\u043B\u044C \u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0441\u0431\u0440\u043E\u0448\u0435\u043D" });
  } catch (err) {
    next(err);
  }
});

// src/server/modules/pairing/pairing.routes.ts
import { Router as Router2 } from "express";

// src/server/shared/validators/pairing.validator.ts
import { z as z2 } from "zod";
var pairRequestSchema = z2.object({
  fromLogin: loginSchema,
  toLogin: loginSchema
});
var pairAcceptSchema = z2.object({
  fromLogin: loginSchema,
  toLogin: loginSchema
});
var pairRejectSchema = z2.object({
  fromLogin: loginSchema,
  toLogin: loginSchema
});
var pairDisconnectSchema = z2.object({
  login: loginSchema
});

// src/server/modules/pairing/pairing.service.ts
init_client();
init_schema();
import { eq as eq6, and as and3 } from "drizzle-orm";
init_storageService();
init_pairService();
init_errors();
var isProd5 = () => process.env.NODE_ENV === "production";
async function requestPairConnection(fromLogin, toLogin) {
  if (fromLogin === toLogin) {
    throw { status: 400, message: "\u041D\u0435\u043B\u044C\u0437\u044F \u0441\u0432\u044F\u0437\u0430\u0442\u044C \u043F\u0430\u0440\u0443 \u0441 \u0441\u0430\u043C\u0438\u043C \u0441\u043E\u0431\u043E\u0439" };
  }
  const fromUser = await findUserByLogin(fromLogin);
  const toUser = await findUserByQuery(toLogin);
  if (!fromUser) throw { status: 404, message: "\u041E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u0435\u043B\u044C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D" };
  if (!toUser) throw { status: 404, message: "\u041F\u0430\u0440\u0442\u043D\u0451\u0440 \u0441 \u0442\u0430\u043A\u0438\u043C \u043B\u043E\u0433\u0438\u043D\u043E\u043C \u0438\u043B\u0438 \u0438\u043C\u0435\u043D\u0435\u043C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D" };
  if (fromUser.partnerLogin) throw { status: 400, message: "\u0412\u044B \u0443\u0436\u0435 \u0441\u043E\u0441\u0442\u043E\u0438\u0442\u0435 \u0432 \u043F\u0430\u0440\u0435", code: "ALREADY_PAIRED" };
  if (toUser.partnerLogin) throw { status: 400, message: "\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u0443\u0436\u0435 \u0441\u043E\u0441\u0442\u043E\u0438\u0442 \u0432 \u043F\u0430\u0440\u0435", code: "TARGET_ALREADY_PAIRED" };
  if (fromUser.gender && toUser.gender && fromUser.gender === toUser.gender) {
    throw { status: 400, message: "\u0420\u0435\u0433\u0438\u0441\u0442\u0440\u0430\u0446\u0438\u044F \u043E\u0434\u043D\u043E\u043F\u043E\u043B\u044B\u0445 \u043F\u0430\u0440 \u0432\u0440\u0435\u043C\u0435\u043D\u043D\u043E \u043D\u0435 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u0442\u0441\u044F \u0441\u0438\u0441\u0442\u0435\u043C\u043E\u0439. Loop \u0441\u043F\u0440\u043E\u0435\u043A\u0442\u0438\u0440\u043E\u0432\u0430\u043D \u0434\u043B\u044F \u0433\u0435\u0442\u0435\u0440\u043E\u0441\u0435\u043A\u0441\u0443\u0430\u043B\u044C\u043D\u044B\u0445 \u043F\u0430\u0440." };
  }
  const reqObj = await createPairRequest(fromUser, toUser);
  return reqObj;
}
async function rejectPairRequest(fromLogin, toLogin) {
  if (isProd5()) {
    if (!isSqlConfigured() || !db) {
      throw new DatabaseUnavailableError();
    }
    try {
      await db.delete(pairRequests).where(
        and3(eq6(pairRequests.fromLogin, fromLogin), eq6(pairRequests.toLogin, toLogin))
      );
      return;
    } catch (err) {
      logger.error("\u0421\u0431\u043E\u0439 \u0443\u0434\u0430\u043B\u0435\u043D\u0438\u044F \u0437\u0430\u043F\u0440\u043E\u0441\u0430 \u043F\u0430\u0440\u044B \u0438\u0437 SQL \u0432 production (fail-fast)", err);
      throw new DatabaseUnavailableError();
    }
  }
  if (isSqlConfigured() && db) {
    try {
      await db.delete(pairRequests).where(
        and3(eq6(pairRequests.fromLogin, fromLogin), eq6(pairRequests.toLogin, toLogin))
      );
    } catch (err) {
      logger.warn("\u0421\u0431\u043E\u0439 \u0443\u0434\u0430\u043B\u0435\u043D\u0438\u044F \u0437\u0430\u043F\u0440\u043E\u0441\u0430 \u043F\u0430\u0440\u044B \u0438\u0437 SQL", void 0, err);
    }
  }
  const store = readEmergencyFile();
  if (store.pairRequests) {
    store.pairRequests = store.pairRequests.filter(
      (r) => !(r.fromLogin === fromLogin && r.toLogin === toLogin)
    );
    writeEmergencyFile(store);
  }
}
async function getPairStatus(login) {
  const user = await findUserByLogin(login);
  if (!user) throw { status: 404, message: "\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D" };
  let partner;
  if (user.partnerLogin) {
    partner = await findUserByLogin(user.partnerLogin);
  }
  let incoming = [];
  let outgoing = [];
  if (isProd5()) {
    if (!isSqlConfigured() || !db) {
      throw new DatabaseUnavailableError();
    }
    try {
      incoming = await db.select().from(pairRequests).where(and3(eq6(pairRequests.toLogin, login), eq6(pairRequests.status, "PENDING")));
      outgoing = await db.select().from(pairRequests).where(and3(eq6(pairRequests.fromLogin, login), eq6(pairRequests.status, "PENDING")));
      return {
        paired: !!user.partnerLogin,
        user: toSafeUser(user),
        partner: partner ? toSafeUser(partner) : null,
        incomingRequests: incoming,
        outgoingRequests: outgoing
      };
    } catch (err) {
      logger.error("\u0421\u0431\u043E\u0439 \u0432\u044B\u0431\u043E\u0440\u043A\u0438 pair_requests \u0438\u0437 SQL \u0432 production (fail-fast)", err);
      throw new DatabaseUnavailableError();
    }
  }
  if (isSqlConfigured() && db) {
    try {
      incoming = await db.select().from(pairRequests).where(and3(eq6(pairRequests.toLogin, login), eq6(pairRequests.status, "PENDING")));
      outgoing = await db.select().from(pairRequests).where(and3(eq6(pairRequests.fromLogin, login), eq6(pairRequests.status, "PENDING")));
    } catch (err) {
      logger.warn("\u0421\u0431\u043E\u0439 \u0432\u044B\u0431\u043E\u0440\u043A\u0438 pair_requests \u0438\u0437 SQL, \u0447\u0442\u0435\u043D\u0438\u0435 \u0438\u0437 \u0444\u0430\u0439\u043B\u0430", void 0, err);
    }
  }
  if (incoming.length === 0 && outgoing.length === 0) {
    const store = readEmergencyFile();
    const allReqs = store.pairRequests || [];
    incoming = allReqs.filter((r) => r.toLogin === login && r.status === "PENDING");
    outgoing = allReqs.filter((r) => r.fromLogin === login && r.status === "PENDING");
  }
  return {
    paired: !!user.partnerLogin,
    user: toSafeUser(user),
    partner: partner ? toSafeUser(partner) : null,
    incomingRequests: incoming,
    outgoingRequests: outgoing
  };
}

// src/server/modules/pairing/pairing.routes.ts
var pairingRouter = Router2();
pairingRouter.post("/request", requireAuth, pairLimiter, validateBody(pairRequestSchema), async (req, res, next) => {
  try {
    const { fromLogin, toLogin } = req.body;
    const userLogin = req.user?.login;
    if (fromLogin !== userLogin) {
      return res.status(403).json({ error: "\u041D\u0435\u043B\u044C\u0437\u044F \u043E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C \u0437\u0430\u043F\u0440\u043E\u0441 \u043E\u0442 \u0447\u0443\u0436\u043E\u0433\u043E \u0438\u043C\u0435\u043D\u0438" });
    }
    const reqObj = await requestPairConnection(fromLogin, toLogin);
    return res.status(201).json({ request: reqObj, message: "\u0417\u0430\u043F\u0440\u043E\u0441 \u043D\u0430 \u0441\u043E\u0435\u0434\u0438\u043D\u0435\u043D\u0438\u0435 \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u0435\u043D" });
  } catch (err) {
    next(err);
  }
});
pairingRouter.post("/accept", requireAuth, validateBody(pairAcceptSchema), async (req, res, next) => {
  try {
    const { fromLogin, toLogin } = req.body;
    const userLogin = req.user?.login;
    if (toLogin !== userLogin) {
      return res.status(403).json({ error: "\u0412\u044B \u043D\u0435 \u043C\u043E\u0436\u0435\u0442\u0435 \u043F\u0440\u0438\u043D\u044F\u0442\u044C \u0447\u0443\u0436\u043E\u0439 \u0437\u0430\u043F\u0440\u043E\u0441" });
    }
    const { updatedMe, updatedPartner } = await acceptPair(toLogin, fromLogin);
    return res.json({
      status: "connected",
      me: updatedMe ? toSafeUser(updatedMe) : null,
      partner: updatedPartner ? toSafeUser(updatedPartner) : null
    });
  } catch (err) {
    next(err);
  }
});
pairingRouter.post("/reject", requireAuth, validateBody(pairRejectSchema), async (req, res, next) => {
  try {
    const { fromLogin, toLogin } = req.body;
    const userLogin = req.user?.login;
    if (toLogin !== userLogin) {
      return res.status(403).json({ error: "\u041D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0430" });
    }
    await rejectPairRequest(fromLogin, toLogin);
    return res.json({ status: "rejected" });
  } catch (err) {
    next(err);
  }
});
pairingRouter.post("/disconnect", requireAuth, validateBody(pairDisconnectSchema), async (req, res, next) => {
  try {
    const { login } = req.body;
    const userLogin = req.user?.login;
    if (login !== userLogin) {
      return res.status(403).json({ error: "\u041D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0430 \u043A \u0440\u0430\u0437\u0440\u044B\u0432\u0443 \u0447\u0443\u0436\u043E\u0439 \u043F\u0430\u0440\u044B" });
    }
    const result = await disconnectPair(login);
    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }
    return res.json({
      status: "disconnected",
      user: result.updatedUser ? toSafeUser(result.updatedUser) : null
    });
  } catch (err) {
    next(err);
  }
});
pairingRouter.get("/status/:login", requireAuth, async (req, res, next) => {
  try {
    const login = String(req.params.login || "").toLowerCase().replace(/^@/, "");
    const userLogin = req.user?.login;
    if (login !== userLogin) {
      return res.status(403).json({ error: "\u041D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0430 \u043A \u0447\u0443\u0436\u043E\u043C\u0443 \u0441\u0442\u0430\u0442\u0443\u0441\u0443 \u043F\u0430\u0440\u044B", code: "FORBIDDEN" });
    }
    const status = await getPairStatus(login);
    return res.json(status);
  } catch (err) {
    next(err);
  }
});

// src/server/modules/couple-data/couple.routes.ts
import { Router as Router3 } from "express";

// src/server/shared/middleware/requirePairOwnership.ts
init_storageService();
function getPairKey(login, partnerLogin) {
  if (!partnerLogin) return login.toLowerCase().trim().replace(/^@/, "");
  return [
    login.toLowerCase().trim().replace(/^@/, ""),
    partnerLogin.toLowerCase().trim().replace(/^@/, "")
  ].sort().join("_");
}
function isUserInCouple(coupleId, userLogin) {
  if (!coupleId || !userLogin) return false;
  const cleanUser = userLogin.toLowerCase().trim().replace(/^@/, "");
  const cleanCouple = coupleId.toLowerCase().trim();
  if (cleanCouple === cleanUser) return true;
  if (cleanCouple === `ai_${cleanUser}`) return true;
  if (cleanCouple.startsWith(`${cleanUser}_`) || cleanCouple.endsWith(`_${cleanUser}`) || cleanCouple.includes(`_${cleanUser}_`)) {
    return true;
  }
  return false;
}
async function getAllowedCoupleKeys(userLogin) {
  const cleanUser = userLogin.toLowerCase().trim().replace(/^@/, "");
  const keys = /* @__PURE__ */ new Set([cleanUser, `ai_${cleanUser}`]);
  try {
    const user = await findUserByLogin(cleanUser);
    const rawPartner = user?.partnerLogin ? String(user.partnerLogin).toLowerCase().trim().replace(/^@/, "") : null;
    if (rawPartner) {
      keys.add(`${cleanUser}_${rawPartner}`);
      keys.add(`${rawPartner}_${cleanUser}`);
      keys.add(getPairKey(cleanUser, rawPartner));
    }
  } catch {
  }
  return keys;
}
async function isUserAuthorizedForCouple(coupleId, userLogin) {
  if (!coupleId || !userLogin) return false;
  const cleanUser = userLogin.toLowerCase().trim().replace(/^@/, "");
  const cleanCouple = coupleId.toLowerCase().trim();
  if (!cleanUser || !cleanCouple) return false;
  const allowed = await getAllowedCoupleKeys(cleanUser);
  return allowed.has(cleanCouple);
}
async function requirePairOwnership(req, res, next) {
  const userLogin = req.user?.login;
  if (!userLogin) {
    return res.status(401).json({ error: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F" });
  }
  let coupleId = null;
  if (req.params?.coupleId || req.params?.key) {
    const targetId = req.params.coupleId || req.params.key;
    if (!isUserInCouple(targetId, userLogin)) {
      logger.security("\u041E\u0442\u043A\u0430\u0437 \u0432 \u0434\u043E\u0441\u0442\u0443\u043F\u0435 (IDOR: params.coupleId/key)", {
        userLogin,
        targetCoupleId: targetId,
        ip: req.ip
      });
      return res.status(403).json({ error: "\u041D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0430", code: "FORBIDDEN" });
    }
    coupleId = targetId;
  }
  if (req.body?.coupleId) {
    if (!isUserInCouple(req.body.coupleId, userLogin)) {
      logger.security("\u041E\u0442\u043A\u0430\u0437 \u0432 \u0434\u043E\u0441\u0442\u0443\u043F\u0435 (IDOR: body.coupleId)", {
        userLogin,
        targetCoupleId: req.body.coupleId,
        ip: req.ip
      });
      return res.status(403).json({ error: "\u041D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0430", code: "FORBIDDEN" });
    }
    coupleId = req.body.coupleId;
  }
  if (req.params?.login1 && req.params?.login2) {
    const l1 = req.params.login1.toLowerCase().trim().replace(/^@/, "");
    const l2 = req.params.login2.toLowerCase().trim().replace(/^@/, "");
    if (l1 !== userLogin && l2 !== userLogin) {
      logger.security("\u041E\u0442\u043A\u0430\u0437 \u0432 \u0434\u043E\u0441\u0442\u0443\u043F\u0435 (IDOR: params.login1/login2)", {
        userLogin,
        target: `${l1}_${l2}`,
        ip: req.ip
      });
      return res.status(403).json({ error: "\u041D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0430", code: "FORBIDDEN" });
    }
    coupleId = getPairKey(l1, l2);
  }
  if (req.body?.login1) {
    const l1 = String(req.body.login1).toLowerCase().trim().replace(/^@/, "");
    const l2 = req.body.login2 ? String(req.body.login2).toLowerCase().trim().replace(/^@/, "") : null;
    if (l1 !== userLogin && l2 !== userLogin) {
      logger.security("\u041E\u0442\u043A\u0430\u0437 \u0432 \u0434\u043E\u0441\u0442\u0443\u043F\u0435 (IDOR: body.login1/login2)", {
        userLogin,
        target: l2 ? `${l1}_${l2}` : l1,
        ip: req.ip
      });
      return res.status(403).json({ error: "\u041D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0430", code: "FORBIDDEN" });
    }
    coupleId = getPairKey(l1, l2);
  }
  if (req.params?.login) {
    const paramLogin = req.params.login.toLowerCase().trim().replace(/^@/, "");
    if (paramLogin !== userLogin) {
      logger.security("\u041E\u0442\u043A\u0430\u0437 \u0432 \u0434\u043E\u0441\u0442\u0443\u043F\u0435 (IDOR: params.login)", {
        userLogin,
        paramLogin,
        ip: req.ip
      });
      return res.status(403).json({ error: "\u041D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0430", code: "FORBIDDEN" });
    }
  }
  if (coupleId) {
    const normalizedCoupleId = coupleId.toLowerCase().trim();
    const allowed = await getAllowedCoupleKeys(userLogin);
    if (!allowed.has(normalizedCoupleId)) {
      logger.security("\u041E\u0442\u043A\u0430\u0437 \u0432 \u0434\u043E\u0441\u0442\u0443\u043F\u0435 (IDOR: \u043A\u043B\u044E\u0447 \u043D\u0435 \u0441\u043E\u0432\u043F\u0430\u0434\u0430\u0435\u0442 \u0441 \u0441\u043E\u044E\u0437\u043E\u043C \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F)", {
        userLogin,
        targetCoupleId: coupleId,
        ip: req.ip
      });
      return res.status(403).json({ error: "\u041D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0430", code: "FORBIDDEN" });
    }
    req.couple = { id: normalizedCoupleId };
  }
  next();
}

// src/server/shared/validators/couple.validator.ts
import { z as z3 } from "zod";
var coupleSyncSchema = z3.object({
  login1: loginSchema,
  login2: loginSchema.optional().nullable(),
  coupleId: z3.string().optional().nullable(),
  payload: z3.record(z3.string(), z3.unknown())
});
var inviteCodeSchema = z3.object({});
var joinInviteSchema = z3.object({
  code: z3.string().min(6, "\u041A\u043E\u0434 \u0441\u043B\u0438\u0448\u043A\u043E\u043C \u043A\u043E\u0440\u043E\u0442\u043A\u0438\u0439").max(20, "\u041A\u043E\u0434 \u0441\u043B\u0438\u0448\u043A\u043E\u043C \u0434\u043B\u0438\u043D\u043D\u044B\u0439")
});

// src/server/modules/couple-data/couple.service.ts
init_storageService();
import crypto9 from "crypto";

// src/server/services/analytics.ts
init_client();
init_schema();
init_logger();
import { eq as eq7, and as and4, gte } from "drizzle-orm";
import crypto8 from "crypto";
async function recordDailyMetrics(coupleId, metricDate, data) {
  try {
    let moodAverage = null;
    let moodEntriesCount = 0;
    let interactionCount = 0;
    let quizCompleted = false;
    let streakDays = 0;
    let radarScores = {
      trust: 50,
      communication: 50,
      passion: 50,
      sharedValues: 50,
      care: 50,
      dailyLife: 50
    };
    if (data) {
      if (Array.isArray(data.moodHistory)) {
        const todayMoods = data.moodHistory.filter((m) => m.date === metricDate);
        moodEntriesCount = todayMoods.length;
        if (moodEntriesCount > 0) {
          moodAverage = todayMoods.reduce((acc, m) => acc + (m.score || 5), 0) / moodEntriesCount;
        }
      }
      const pulses = Array.isArray(data.pulseHistory) ? data.pulseHistory.filter((p) => p.date === metricDate).length : 0;
      interactionCount = pulses;
      if (data.dailyQuiz && data.dailyQuiz.id === metricDate) {
        quizCompleted = !!(data.dailyQuiz.partner1Answer || data.dailyQuiz.partner2Answer);
      }
      if (data.ranking) {
        streakDays = data.ranking.streakDays || 0;
      }
      const tests = Array.isArray(data.tests) ? data.tests : [];
      const testDoneCount = tests.filter((t) => t.partner1Done || t.partner2Done).length;
      radarScores = {
        trust: Math.min(100, 50 + testDoneCount * 5 + (moodAverage ? moodAverage * 2 : 0)),
        communication: Math.min(100, 50 + interactionCount * 10),
        passion: Math.min(100, 50 + (quizCompleted ? 10 : 0)),
        sharedValues: 60 + testDoneCount * 3,
        care: Math.min(100, 50 + (data.smallCravings?.filter((c) => c.fulfilled).length || 0) * 5),
        dailyLife: Math.min(100, 50 + (data.dateInvites?.filter((d) => d.status === "CONFIRMED").length || 0) * 10)
      };
    }
    if (!db) {
      return;
    }
    await db.insert(relationshipMetrics).values({
      id: crypto8.randomUUID(),
      coupleId,
      metricDate,
      radarScores,
      moodAverage,
      moodEntriesCount,
      interactionCount,
      quizCompleted,
      streakDays,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    }).onConflictDoUpdate({
      target: [relationshipMetrics.coupleId, relationshipMetrics.metricDate],
      set: {
        radarScores,
        moodAverage,
        moodEntriesCount,
        interactionCount,
        quizCompleted,
        streakDays
      }
    });
    logger.info(`Recorded daily metrics for ${coupleId} on ${metricDate}`);
  } catch (err) {
    logger.info(`Failed to record daily metrics for ${coupleId}: ${err.message}`);
  }
}
async function getTrends(coupleId, periodDays) {
  if (!db) return [];
  const pastDate = /* @__PURE__ */ new Date();
  pastDate.setDate(pastDate.getDate() - periodDays);
  const dateString = pastDate.toISOString().split("T")[0];
  try {
    const records = await db.select().from(relationshipMetrics).where(and4(
      eq7(relationshipMetrics.coupleId, coupleId),
      gte(relationshipMetrics.metricDate, dateString)
    )).orderBy(relationshipMetrics.metricDate);
    return records;
  } catch (err) {
    logger.info(`Failed to fetch trends for ${coupleId}: ${err.message}`);
    return [];
  }
}

// src/utils/rankingEngine.ts
var COUPLE_LEVELS = [
  {
    level: 1,
    name: "\u041F\u0435\u0440\u0432\u0430\u044F \u0438\u0441\u043A\u0440\u0430",
    minXP: 0,
    maxXP: 300,
    color: "gold",
    iconName: "Sparkles",
    description: "\u041D\u0430\u0447\u0430\u043B\u043E \u043F\u0443\u0442\u0438: \u043F\u0435\u0440\u0432\u044B\u0435 \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u043D\u044B\u0435 \u0448\u0430\u0433\u0438, \u0438\u0441\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u043D\u0438\u0435 \u0441\u0442\u0438\u043B\u0435\u0439 \u043F\u0440\u0438\u0432\u044F\u0437\u0430\u043D\u043D\u043E\u0441\u0442\u0438 \u0438 \u044F\u0437\u044B\u043A\u043E\u0432 \u043B\u044E\u0431\u0432\u0438.",
    perks: ["\u0411\u0430\u0437\u043E\u0432\u044B\u0435 \u0442\u0435\u0441\u0442\u044B", "\u041A\u0430\u0441\u0430\u043D\u0438\u044F Love Taps", "\u041A\u043E\u043B\u0435\u0441\u043E \u0441\u0432\u0438\u0434\u0430\u043D\u0438\u0439"],
    nextLevelName: "\u0412\u0437\u0430\u0438\u043C\u043D\u044B\u0439 \u0440\u0435\u0437\u043E\u043D\u0430\u043D\u0441"
  },
  {
    level: 2,
    name: "\u0412\u0437\u0430\u0438\u043C\u043D\u044B\u0439 \u0440\u0435\u0437\u043E\u043D\u0430\u043D\u0441",
    minXP: 300,
    maxXP: 750,
    color: "rose",
    iconName: "Heart",
    description: "\u0422\u0451\u043F\u043B\u0430\u044F \u0441\u043E\u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430: \u043E\u0442\u043A\u0440\u044B\u0442\u044B\u0435 \u0434\u0438\u0430\u043B\u043E\u0433\u0438, \u043F\u0435\u0440\u0432\u044B\u0435 \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u043D\u044B\u0435 \u0441\u0432\u0438\u0434\u0430\u043D\u0438\u044F \u0438 \u0440\u0435\u0433\u0443\u043B\u044F\u0440\u043D\u044B\u0439 \u0447\u0435\u043A\u0438\u043D \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043D\u0438\u044F.",
    perks: ["\u0410\u043D\u0430\u043B\u0438\u0437 \u043A\u043E\u043D\u0444\u043B\u0438\u043A\u0442\u043E\u0432 \u043F\u043E \u0413\u043E\u0442\u0442\u043C\u0430\u043D\u0443", "\u041A\u0430\u0440\u0442\u043E\u0447\u043A\u0438 Deep Talk", "\u0421\u0435\u043A\u0440\u0435\u0442\u043D\u044B\u0439 \u0432\u0438\u0448\u043B\u0438\u0441\u0442"],
    nextLevelName: "\u0413\u043B\u0443\u0431\u043E\u043A\u0430\u044F \u043F\u0440\u0438\u0432\u044F\u0437\u0430\u043D\u043D\u043E\u0441\u0442\u044C"
  },
  {
    level: 3,
    name: "\u0413\u043B\u0443\u0431\u043E\u043A\u0430\u044F \u043F\u0440\u0438\u0432\u044F\u0437\u0430\u043D\u043D\u043E\u0441\u0442\u044C",
    minXP: 750,
    maxXP: 1500,
    color: "teal",
    iconName: "ShieldCheck",
    description: "\u0418\u0441\u0442\u0438\u043D\u043D\u0430\u044F \u0431\u043B\u0438\u0437\u043E\u0441\u0442\u044C: \u0433\u043B\u0443\u0431\u043E\u043A\u043E\u0435 \u0432\u0437\u0430\u0438\u043C\u043E\u043F\u043E\u043D\u0438\u043C\u0430\u043D\u0438\u0435 \u0442\u0440\u0438\u0433\u0433\u0435\u0440\u043E\u0432, \u0437\u0430\u0431\u043E\u0442\u0430 \u0431\u0435\u0437 \u0441\u043B\u043E\u0432 \u0438 \u0443\u0441\u0442\u043E\u0439\u0447\u0438\u0432\u043E\u0435 \u0434\u043E\u0432\u0435\u0440\u0438\u0435.",
    perks: ["\u041A\u0430\u043F\u0441\u0443\u043B\u0430 \u0432\u0440\u0435\u043C\u0435\u043D\u0438", "\u0418\u043D\u0434\u0435\u043A\u0441 \u044D\u043C\u043E\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u043E\u0439 \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u0438", "\u0418\u043D\u0434\u0438\u0432\u0438\u0434\u0443\u0430\u043B\u044C\u043D\u044B\u0435 \u0441\u043E\u0432\u0435\u0442\u044B \u0421\u043E\u0432\u044B"],
    nextLevelName: "\u041D\u0435\u0440\u0430\u0437\u043B\u0443\u0447\u043D\u044B\u0435 \u0441\u0435\u0440\u0434\u0446\u0430"
  },
  {
    level: 4,
    name: "\u041D\u0435\u0440\u0430\u0437\u043B\u0443\u0447\u043D\u044B\u0435 \u0441\u0435\u0440\u0434\u0446\u0430",
    minXP: 1500,
    maxXP: 2500,
    color: "coral",
    iconName: "Flame",
    description: "\u041A\u0440\u0435\u043F\u043A\u0438\u0439 \u0441\u043E\u044E\u0437: \u0441\u043B\u0430\u0436\u0435\u043D\u043D\u043E\u0441\u0442\u044C \u0432 \u0431\u044B\u0442\u0443, \u0441\u0442\u0440\u0430\u0441\u0442\u0438, \u0446\u0435\u043D\u043D\u043E\u0441\u0442\u044F\u0445 \u0438 \u043F\u0440\u0435\u043E\u0434\u043E\u043B\u0435\u043D\u0438\u0438 \u0436\u0438\u0437\u043D\u0435\u043D\u043D\u044B\u0445 \u0432\u044B\u0437\u043E\u0432\u043E\u0432.",
    perks: ["\u0420\u0430\u0434\u0430\u0440 \u043E\u0442\u043D\u043E\u0448\u0435\u043D\u0438\u0439 PRO", "\u0421\u043E\u0432\u043C\u0435\u0441\u0442\u043D\u044B\u0435 \u0447\u0435\u043B\u043B\u0435\u043D\u0434\u0436\u0438 \u043C\u0435\u0441\u044F\u0446\u0430", "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u044F \u0434\u043E\u043B\u0433\u043E\u0441\u0440\u043E\u0447\u043D\u044B\u0445 \u0446\u0435\u043B\u0435\u0439"],
    nextLevelName: "\u0410\u0431\u0441\u043E\u043B\u044E\u0442\u043D\u0430\u044F \u0433\u0430\u0440\u043C\u043E\u043D\u0438\u044F"
  },
  {
    level: 5,
    name: "\u0410\u0431\u0441\u043E\u043B\u044E\u0442\u043D\u0430\u044F \u0433\u0430\u0440\u043C\u043E\u043D\u0438\u044F",
    minXP: 2500,
    maxXP: 4e3,
    color: "amber",
    iconName: "Crown",
    description: "\u041C\u0430\u0441\u0442\u0435\u0440\u0441\u0442\u0432\u043E \u043B\u044E\u0431\u0432\u0438: \u0431\u0435\u0437\u0443\u0441\u043B\u043E\u0432\u043D\u043E\u0435 \u043F\u0440\u0438\u043D\u044F\u0442\u0438\u0435, \u0432\u044B\u0441\u043E\u043A\u0430\u044F \u043F\u0441\u0438\u0445\u043E\u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u0430\u044F \u0437\u0440\u0435\u043B\u043E\u0441\u0442\u044C \u0438 \u043D\u0435\u0440\u0443\u0448\u0438\u043C\u0430\u044F \u043E\u043F\u043E\u0440\u0430.",
    perks: ["\u0417\u043E\u043B\u043E\u0442\u043E\u0439 \u0441\u0442\u0430\u0442\u0443\u0441 \u043F\u0430\u0440\u044B", "\u041F\u043E\u043B\u043D\u044B\u0439 \u043F\u0441\u0438\u0445\u043E\u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u043F\u0430\u0441\u043F\u043E\u0440\u0442 \u0441\u043E\u044E\u0437\u0430", "VIP-\u0441\u0446\u0435\u043D\u0430\u0440\u0438\u0438 \u0441\u0432\u0438\u0434\u0430\u043D\u0438\u0439"],
    nextLevelName: "\u041B\u0435\u0433\u0435\u043D\u0434\u0430\u0440\u043D\u044B\u0439 \u0441\u043E\u044E\u0437"
  },
  {
    level: 6,
    name: "\u041B\u0435\u0433\u0435\u043D\u0434\u0430\u0440\u043D\u044B\u0439 \u0441\u043E\u044E\u0437",
    minXP: 4e3,
    maxXP: 1e4,
    color: "purple",
    iconName: "Trophy",
    description: "\u0412\u0435\u0440\u0448\u0438\u043D\u0430 \u0433\u0430\u0440\u043C\u043E\u043D\u0438\u0438: \u044D\u0442\u0430\u043B\u043E\u043D\u043D\u044B\u0435 \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0441\u043A\u0438\u0435 \u043E\u0442\u043D\u043E\u0448\u0435\u043D\u0438\u044F, \u043F\u0440\u043E\u0432\u0435\u0440\u0435\u043D\u043D\u044B\u0435 \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u043D\u044B\u043C \u043E\u043F\u044B\u0442\u043E\u043C \u0438 \u0432\u0440\u0435\u043C\u0435\u043D\u0435\u043C.",
    perks: ["\u041B\u0435\u0433\u0435\u043D\u0434\u0430\u0440\u043D\u044B\u0439 \u0441\u0442\u0430\u0442\u0443\u0441", "\u0410\u0440\u0445\u0438\u0432 \u043B\u0443\u0447\u0448\u0438\u0445 \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u043D\u044B\u0445 \u0432\u043E\u0441\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0439", "\u0411\u0435\u0441\u0441\u0440\u043E\u0447\u043D\u044B\u0439 \u0434\u043E\u0441\u0442\u0443\u043F \u043A\u043E \u0432\u0441\u0435\u043C \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u044F\u043C"],
    nextLevelName: "\u041C\u0430\u043A\u0441\u0438\u043C\u0430\u043B\u044C\u043D\u044B\u0439 \u0440\u0430\u043D\u0433"
  }
];
function getCoupleLevelInfo(xp) {
  const currentLevel = COUPLE_LEVELS.slice().reverse().find((l) => xp >= l.minXP) || COUPLE_LEVELS[0];
  const nextLevel = COUPLE_LEVELS.find((l) => l.level === currentLevel.level + 1);
  const rangeSpan = nextLevel ? nextLevel.minXP - currentLevel.minXP : 2e3;
  const currentInLevel = xp - currentLevel.minXP;
  const progressPercent = nextLevel ? Math.min(100, Math.max(0, Math.round(currentInLevel / rangeSpan * 100))) : 100;
  const xpToNext = nextLevel ? Math.max(0, nextLevel.minXP - xp) : 0;
  return {
    level: currentLevel.level,
    levelName: currentLevel.name,
    color: currentLevel.color,
    iconName: currentLevel.iconName,
    description: currentLevel.description,
    perks: currentLevel.perks,
    currentXP: xp,
    minXP: currentLevel.minXP,
    nextLevelMinXP: nextLevel ? nextLevel.minXP : currentLevel.maxXP,
    xpToNext,
    progressPercent,
    nextLevelName: nextLevel?.name || "\u041C\u0430\u043A\u0441\u0438\u043C\u0430\u043B\u044C\u043D\u044B\u0439 \u0440\u0430\u043D\u0433"
  };
}
function computeCoupleRatingAnalytics(params) {
  const { xpHistory, totalXP, tests, dateInvites, smallCravings, loveTaps, pulseHistory, challenges } = params;
  const levelInfo = getCoupleLevelInfo(totalXP);
  let testXP = 0;
  let dateXP = 0;
  let reactionXP = 0;
  let careXP = 0;
  let challengeXP = 0;
  let p1XP = 0;
  let p2XP = 0;
  const p1TestsCount = tests.filter((t) => t.partner1Done).length;
  const p2TestsCount = tests.filter((t) => t.partner2Done).length;
  const bothTestsCount = tests.filter((t) => t.partner1Done && t.partner2Done).length;
  const confirmedDates = dateInvites.filter((d) => d.status === "CONFIRMED" || d.completed);
  const completedReviews = dateInvites.filter((d) => d.review);
  const fulfilledCravings = smallCravings.filter((c) => c.fulfilled);
  const p1TapsCount = loveTaps.length;
  const pulseCount = pulseHistory.length;
  const completedChallenges = challenges.filter((c) => c.partner1Completed || c.partner2Completed);
  testXP = (p1TestsCount + p2TestsCount) * 100 + bothTestsCount * 50;
  dateXP = dateInvites.length * 20 + confirmedDates.length * 50 + completedReviews.length * 80;
  reactionXP = p1TapsCount * 5 + pulseCount * 25;
  careXP = fulfilledCravings.length * 50 + smallCravings.length * 20;
  challengeXP = completedChallenges.length * 60;
  p1XP = p1TestsCount * 100 + bothTestsCount * 25 + Math.round(dateXP * 0.5) + Math.round(reactionXP * 0.5) + Math.round(careXP * 0.5);
  p2XP = p2TestsCount * 100 + bothTestsCount * 25 + Math.round(dateXP * 0.5) + Math.round(reactionXP * 0.5) + Math.round(careXP * 0.5);
  if (xpHistory && xpHistory.length > 0) {
    xpHistory.forEach((entry) => {
      if (entry.partnerId === "partner1") p1XP += entry.points;
      else if (entry.partnerId === "partner2") p2XP += entry.points;
      else {
        p1XP += Math.round(entry.points / 2);
        p2XP += Math.round(entry.points / 2);
      }
    });
  }
  const effectiveTotal = Math.max(totalXP, p1XP + p2XP, 0);
  const partnerSum = p1XP + p2XP;
  const partner1Percent = partnerSum > 0 ? Math.min(95, Math.max(5, Math.round(p1XP / partnerSum * 100))) : 50;
  const partner2Percent = 100 - partner1Percent;
  const balanceDiff = Math.abs(partner1Percent - partner2Percent);
  const balanceScore = Math.max(10, 100 - balanceDiff * 2);
  let balanceStatus = "\u0420\u0430\u0432\u043D\u044B\u0439 \u0432\u043A\u043B\u0430\u0434 \u043E\u0431\u043E\u0438\u0445";
  if (balanceDiff > 35) {
    balanceStatus = "\u041E\u0434\u0438\u043D \u043F\u0430\u0440\u0442\u043D\u0451\u0440 \u043F\u0440\u043E\u044F\u0432\u043B\u044F\u0435\u0442 \u0431\u043E\u043B\u044C\u0448\u0435 \u0438\u043D\u0438\u0446\u0438\u0430\u0442\u0438\u0432\u044B";
  } else if (balanceDiff > 18) {
    balanceStatus = "\u0425\u043E\u0440\u043E\u0448\u0438\u0439 \u0431\u0430\u043B\u0430\u043D\u0441";
  }
  const testsCoverage = Math.min(1, (p1TestsCount + p2TestsCount) / 8);
  const dateEngagement = Math.min(1, (confirmedDates.length + 1) / 3);
  const activityFactor = Math.min(1, effectiveTotal / 2e3);
  const synergyScore = Math.min(
    100,
    Math.max(25, Math.round(balanceScore * 0.35 + testsCoverage * 30 + dateEngagement * 20 + activityFactor * 15))
  );
  let synergyStatus = "\u0425\u043E\u0440\u043E\u0448\u0438\u0439 \u043A\u043E\u043D\u0442\u0430\u043A\u0442";
  if (synergyScore >= 88) synergyStatus = "\u041E\u0442\u043B\u0438\u0447\u043D\u0430\u044F \u043A\u043E\u043C\u0430\u043D\u0434\u0430";
  else if (synergyScore >= 70) synergyStatus = "\u0422\u0451\u043F\u043B\u044B\u0439 \u043A\u043E\u043D\u0442\u0430\u043A\u0442";
  else if (synergyScore < 50) synergyStatus = "\u0421\u0442\u043E\u0438\u0442 \u0447\u0430\u0449\u0435 \u0431\u044B\u0432\u0430\u0442\u044C \u0432\u0434\u0432\u043E\u0451\u043C";
  const categories = [
    {
      key: "tests",
      title: "\u041F\u0441\u0438\u0445\u043E\u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u0438\u0435 \u0442\u0435\u0441\u0442\u044B",
      subtitle: `${p1TestsCount + p2TestsCount} \u043F\u0440\u043E\u0439\u0434\u0435\u043D\u043E (${bothTestsCount} \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u043D\u043E)`,
      points: testXP,
      count: p1TestsCount + p2TestsCount,
      color: "indigo",
      iconName: "ShieldCheck",
      xpPerAction: "+150 XP \u0437\u0430 \u0442\u0435\u0441\u0442, +100 XP \u0431\u043E\u043D\u0443\u0441"
    },
    {
      key: "dates",
      title: "\u0421\u0432\u0438\u0434\u0430\u043D\u0438\u044F \u0438 \u0432\u0441\u0442\u0440\u0435\u0447\u0438",
      subtitle: `${dateInvites.length} \u0441\u043E\u0437\u0434\u0430\u043D\u043E, ${confirmedDates.length} \u043F\u0440\u043E\u0432\u0435\u0434\u0435\u043D\u043E`,
      points: dateXP,
      count: dateInvites.length,
      color: "rose",
      iconName: "Wine",
      xpPerAction: "+40..150 XP \u0437\u0430 \u0441\u0432\u0438\u0434\u0430\u043D\u0438\u0435"
    },
    {
      key: "reactions",
      title: "\u0411\u044B\u0441\u0442\u0440\u044B\u0435 \u0440\u0435\u0430\u043A\u0446\u0438\u0438 \u0438 \u0447\u0435\u043A\u0438\u043D\u044B",
      subtitle: `${p1TapsCount} \u043A\u0430\u0441\u0430\u043D\u0438\u0439, ${pulseCount} \u0437\u0430\u043C\u0435\u0440\u043E\u0432 \u043F\u0443\u043B\u044C\u0441\u0430`,
      points: reactionXP,
      count: p1TapsCount + pulseCount,
      color: "gold",
      iconName: "Zap",
      xpPerAction: "+10..25 XP \u0437\u0430 \u0447\u0435\u043A\u0438\u043D"
    },
    {
      key: "care",
      title: "\u0417\u0430\u0431\u043E\u0442\u0430 \u0438 \u0436\u0435\u043B\u0430\u043D\u0438\u044F",
      subtitle: `${fulfilledCravings.length} \u0438\u0437 ${smallCravings.length} \u0438\u0441\u043F\u043E\u043B\u043D\u0435\u043D\u043E`,
      points: careXP,
      count: smallCravings.length,
      color: "emerald",
      iconName: "Heart",
      xpPerAction: "+50 XP \u0437\u0430 \u0438\u0441\u043F\u043E\u043B\u043D\u0435\u043D\u0438\u0435"
    },
    {
      key: "challenges",
      title: "\u0427\u0435\u043B\u043B\u0435\u043D\u0434\u0436\u0438 \u0438 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438",
      subtitle: `${completedChallenges.length} \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u043D\u044B\u0445 \u0437\u0430\u0434\u0430\u043D\u0438\u0439`,
      points: challengeXP,
      count: completedChallenges.length,
      color: "coral",
      iconName: "Target",
      xpPerAction: "+60 XP \u0437\u0430 \u0447\u0435\u043B\u043B\u0435\u043D\u0434\u0436"
    }
  ];
  const timelineData = (() => {
    const sorted = [...xpHistory || []].filter((e) => e && typeof e.points === "number" && e.timestamp).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    if (sorted.length === 0) {
      return [
        { name: "\u0421\u0442\u0430\u0440\u0442", total: 0, p1: 0, p2: 0, tests: 0, dates: 0, reactions: 0, care: 0 },
        { name: "\u0421\u0435\u0439\u0447\u0430\u0441", total: effectiveTotal, p1: p1XP, p2: p2XP, tests: testXP, dates: dateXP, reactions: reactionXP, care: careXP }
      ];
    }
    const byDate = /* @__PURE__ */ new Map();
    let accTotal = 0, accP1 = 0, accP2 = 0, accTests = 0, accDates = 0, accReactions = 0, accCare = 0;
    for (const entry of sorted) {
      const d = new Date(entry.timestamp);
      const label = Number.isNaN(d.getTime()) ? "\u0420\u0430\u043D\u0435\u0435" : d.toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit" });
      accTotal += entry.points;
      if (entry.partnerId === "partner1") accP1 += entry.points;
      else if (entry.partnerId === "partner2") accP2 += entry.points;
      else {
        accP1 += Math.round(entry.points / 2);
        accP2 += Math.round(entry.points / 2);
      }
      if (entry.category === "test") accTests += entry.points;
      else if (entry.category === "date") accDates += entry.points;
      else if (entry.category === "craving") accCare += entry.points;
      else accReactions += entry.points;
      byDate.set(label, {
        total: accTotal,
        p1: accP1,
        p2: accP2,
        tests: accTests,
        dates: accDates,
        reactions: accReactions,
        care: accCare
      });
    }
    const points = Array.from(byDate.entries()).slice(-7).map(([name, vals]) => ({ name, ...vals }));
    return points.length === 1 ? [{ name: "\u0421\u0442\u0430\u0440\u0442", total: 0, p1: 0, p2: 0, tests: 0, dates: 0, reactions: 0, care: 0 }, ...points] : points;
  })();
  return {
    totalXP: effectiveTotal,
    levelInfo,
    partner1XP: p1XP,
    partner2XP: p2XP,
    partner1Percent,
    partner2Percent,
    balanceScore,
    balanceStatus,
    categories,
    synergyScore,
    synergyStatus,
    timelineData
  };
}

// src/server/modules/couple-data/couple.service.ts
init_client();
init_schema();
import { eq as eq8 } from "drizzle-orm";
async function syncCouplePayload(params, senderUserLogin) {
  const { login1, login2, coupleId, payload } = params;
  let key = coupleId;
  if (!key) {
    if (login2) {
      const l1 = String(login1).toLowerCase().trim().replace(/^@/, "");
      const l2 = String(login2).toLowerCase().trim().replace(/^@/, "");
      key = [l1, l2].sort().join("_");
    } else {
      key = String(login1).toLowerCase().trim().replace(/^@/, "");
    }
  }
  const existing = await getCoupleData(key);
  const merged = mergeCoupleData(existing, payload);
  try {
    const p1Name = merged.coupleProfile?.partner1?.name || "Partner 1";
    const p2Name = merged.coupleProfile?.partner2?.name || "Partner 2";
    const analytics = computeCoupleRatingAnalytics({
      xpHistory: merged.xpHistory || [],
      totalXP: merged.totalXP || 0,
      tests: merged.tests || [],
      dateInvites: merged.dateInvites || [],
      smallCravings: merged.smallCravings || [],
      loveTaps: merged.loveTaps || [],
      pulseHistory: merged.pulseHistory || [],
      challenges: merged.challenges || [],
      p1Name,
      p2Name
    });
    merged.level = analytics.levelInfo.level;
    merged.levelName = analytics.levelInfo.levelName;
    merged.testsCompletedCount = (merged.tests || []).filter((t) => t.partner1Done || t.partner2Done).length;
    if (merged.coupleProfile) {
      merged.coupleProfile.level = analytics.levelInfo.level;
      merged.coupleProfile.levelName = analytics.levelInfo.levelName;
      merged.coupleProfile.testsCompletedCount = merged.testsCompletedCount;
    }
  } catch (e) {
    logger.error("Failed to compute couple rating on server", e);
  }
  await saveCoupleData(key, merged);
  try {
    const todayDate = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
    await recordDailyMetrics(key, todayDate, merged);
  } catch (err) {
    logger.warn("\u0421\u0431\u043E\u0439 \u0437\u0430\u043F\u0438\u0441\u0438 \u0435\u0436\u0435\u0434\u043D\u0435\u0432\u043D\u044B\u0445 \u043C\u0435\u0442\u0440\u0438\u043A \u0432 analytics", { coupleId: key }, err);
  }
  if (login2) {
    const sender = String(senderUserLogin || "").toLowerCase().trim().replace(/^@/, "");
    const otherLogin = String(login1).toLowerCase().trim().replace(/^@/, "") === sender ? String(login2).toLowerCase().trim().replace(/^@/, "") : String(login1).toLowerCase().trim().replace(/^@/, "");
    sendSSEEventToUser(otherLogin, "schedule_updated", { key, timestamp: (/* @__PURE__ */ new Date()).toISOString() });
    sendSSEEventToUser(otherLogin, "couple_updated", { key, timestamp: (/* @__PURE__ */ new Date()).toISOString() });
  }
  return { key, data: merged };
}
async function fetchCoupleDataByKey(key) {
  const cleanKey = String(key || "").toLowerCase().trim();
  return await getCoupleData(cleanKey);
}
async function fetchCoupleDataByLogins(login1, login2) {
  const l1 = String(login1 || "").toLowerCase().replace(/^@/, "");
  const l2 = String(login2 || "").toLowerCase().replace(/^@/, "");
  const key = [l1, l2].sort().join("_");
  return await getCoupleData(key);
}
async function generateInviteCode(requesterLogin) {
  const cleanLogin = String(requesterLogin || "").toLowerCase().trim().replace(/^@/, "");
  if (!cleanLogin) throw { status: 401, message: "\u0422\u0440\u0435\u0431\u0443\u0435\u0442\u0441\u044F \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F" };
  const code = `LOOP-${crypto9.randomInt(1e5, 1e6)}`;
  const expiresAt = new Date(Date.now() + 10 * 60 * 1e3).toISOString();
  if (isSqlConfigured() && db) {
    try {
      const res = await db.update(users).set({ inviteCode: code, inviteCodeExpires: expiresAt }).where(eq8(users.login, cleanLogin)).returning?.();
      void res;
    } catch (e) {
      logger.warn("generateInviteCode SQL failed, fallback to file", void 0, e);
      const store = readEmergencyFile();
      if (store.users?.[cleanLogin]) {
        store.users[cleanLogin].inviteCode = code;
        store.users[cleanLogin].inviteCodeExpires = expiresAt;
        writeEmergencyFile(store);
      }
    }
    try {
      const store = readEmergencyFile();
      if (store.users?.[cleanLogin]) {
        store.users[cleanLogin].inviteCode = code;
        store.users[cleanLogin].inviteCodeExpires = expiresAt;
        writeEmergencyFile(store);
      }
    } catch {
    }
  } else {
    const store = readEmergencyFile();
    if (!store.users) store.users = {};
    if (!store.users[cleanLogin]) store.users[cleanLogin] = { login: cleanLogin };
    store.users[cleanLogin].inviteCode = code;
    store.users[cleanLogin].inviteCodeExpires = expiresAt;
    writeEmergencyFile(store);
  }
  if (isSqlConfigured() && db) {
    try {
      await db.update(users).set({ inviteCode: code, inviteCodeExpires: expiresAt }).where(eq8(users.login, cleanLogin));
    } catch {
    }
  }
  return code;
}
async function joinInvite(joinerLogin, rawCode) {
  const cleanLogin = String(joinerLogin || "").toLowerCase().trim().replace(/^@/, "");
  const cleanCode = String(rawCode || "").trim().toUpperCase();
  if (!cleanLogin || !cleanCode) throw { status: 400, message: "\u041A\u043E\u0434 \u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u0435\u043D" };
  let inviterLogin = null;
  let inviterRow = null;
  if (isSqlConfigured() && db) {
    try {
      const rows = await db.select().from(users).where(eq8(users.inviteCode, cleanCode)).limit(1);
      if (rows.length) inviterRow = rows[0];
    } catch (e) {
      logger.warn("joinInvite SQL select failed", void 0, e);
    }
  }
  if (!inviterRow) {
    const store = readEmergencyFile();
    const found = Object.values(store.users || {}).find((u) => String(u.inviteCode || "").toUpperCase() === cleanCode);
    if (found) inviterRow = found;
  }
  if (!inviterRow) throw { status: 404, message: "\u041A\u043E\u0434 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D" };
  const expires = inviterRow.inviteCodeExpires ? new Date(String(inviterRow.inviteCodeExpires)) : null;
  if (!expires || isNaN(expires.getTime()) || expires.getTime() < Date.now()) throw { status: 410, message: "\u041A\u043E\u0434 \u0438\u0441\u0442\u0451\u043A" };
  inviterLogin = String(inviterRow.login || "").toLowerCase().trim();
  if (!inviterLogin) throw { status: 404, message: "\u0412\u043B\u0430\u0434\u0435\u043B\u0435\u0446 \u043A\u043E\u0434\u0430 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D" };
  if (inviterLogin === cleanLogin) throw { status: 400, message: "\u041D\u0435\u043B\u044C\u0437\u044F \u043F\u0440\u0438\u0441\u043E\u0435\u0434\u0438\u043D\u0438\u0442\u044C\u0441\u044F \u043A \u0441\u0435\u0431\u0435" };
  const { findUserByLogin: findUserByLogin2 } = await Promise.resolve().then(() => (init_storageService(), storageService_exports));
  const joiner = await findUserByLogin2(cleanLogin);
  const inviter = await findUserByLogin2(inviterLogin);
  if (!joiner || !inviter) throw { status: 404, message: "\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D" };
  if (joiner.partnerLogin) throw { status: 409, message: "\u0412\u044B \u0443\u0436\u0435 \u0432 \u043F\u0430\u0440\u0435" };
  if (inviter.partnerLogin) throw { status: 409, message: "\u0412\u043B\u0430\u0434\u0435\u043B\u0435\u0446 \u043A\u043E\u0434\u0430 \u0443\u0436\u0435 \u0432 \u043F\u0430\u0440\u0435" };
  const { acceptPair: acceptPair2 } = await Promise.resolve().then(() => (init_pairService(), pairService_exports));
  const { createPairRequest: createPairRequest2 } = await Promise.resolve().then(() => (init_pairService(), pairService_exports));
  await createPairRequest2(inviter, joiner);
  const result = await acceptPair2(cleanLogin, inviterLogin);
  if (isSqlConfigured() && db) {
    try {
      await db.update(users).set({ inviteCode: null, inviteCodeExpires: null }).where(eq8(users.login, inviterLogin));
    } catch {
    }
  }
  try {
    const store = readEmergencyFile();
    if (store.users?.[inviterLogin]) {
      store.users[inviterLogin].inviteCode = null;
      store.users[inviterLogin].inviteCodeExpires = null;
      writeEmergencyFile(store);
    }
  } catch {
  }
  void result;
  return { partnerLogin: inviterLogin };
}

// src/server/modules/couple-data/couple.routes.ts
var coupleRouter = Router3();
coupleRouter.post("/sync", requireAuth, requirePairOwnership, validateBody(coupleSyncSchema), async (req, res, next) => {
  try {
    const { login1, login2, coupleId, payload } = req.body;
    const result = await syncCouplePayload(
      { login1, login2, coupleId, payload },
      req.user?.login
    );
    return res.json({
      status: "synced",
      key: result.key,
      data: result.data,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  } catch (err) {
    next(err);
  }
});
coupleRouter.get("/data/:key", requireAuth, requirePairOwnership, async (req, res, next) => {
  try {
    const key = String(req.params.key || "").toLowerCase().trim();
    const data = await fetchCoupleDataByKey(key);
    return res.json({ data: data || null });
  } catch (err) {
    next(err);
  }
});
coupleRouter.get("/data/:login1/:login2", requireAuth, requirePairOwnership, async (req, res, next) => {
  try {
    const data = await fetchCoupleDataByLogins(req.params.login1, req.params.login2);
    return res.json({ data: data || null });
  } catch (err) {
    next(err);
  }
});
coupleRouter.post("/generate-code", requireAuth, validateBody(inviteCodeSchema), async (req, res, next) => {
  try {
    const code = await generateInviteCode(req.user?.login);
    return res.json({ code });
  } catch (err) {
    next(err);
  }
});
coupleRouter.post("/join", requireAuth, validateBody(joinInviteSchema), async (req, res, next) => {
  try {
    await joinInvite(req.user?.login, req.body.code);
    return res.json({ status: "joined" });
  } catch (err) {
    next(err);
  }
});

// src/server/modules/pet/pet.routes.ts
import { Router as Router4 } from "express";

// src/server/shared/validators/pet.validator.ts
import { z as z4 } from "zod";
var petBirthSchema = z4.object({
  species: z4.enum(["dog", "cat"]),
  name: z4.string().min(1, "\u0418\u043C\u044F \u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u043E").max(50, "\u0418\u043C\u044F \u0441\u043B\u0438\u0448\u043A\u043E\u043C \u0434\u043B\u0438\u043D\u043D\u043E\u0435")
});
var petActionSchema = z4.object({
  action: z4.enum(["feed", "play", "wash", "sleep", "hug"])
});
var petProposeNameSchema = z4.object({
  name: z4.string().min(1, "\u0418\u043C\u044F \u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u043E").max(50, "\u0418\u043C\u044F \u0441\u043B\u0438\u0448\u043A\u043E\u043C \u0434\u043B\u0438\u043D\u043D\u043E\u0435")
});
var petConfirmNameSchema = z4.object({
  confirm: z4.boolean()
});
var petSwitchSchema = z4.object({
  species: z4.enum(["dog", "cat"])
});

// src/server/modules/pet/pet.service.ts
init_client();
init_schema();
import { eq as eq9, and as and5, or as or5, gte as gte2, sql as sql4 } from "drizzle-orm";
import crypto10 from "crypto";
init_storageService();
var isProd6 = () => process.env.NODE_ENV === "production";
var DEFAULT_PET_STATE = {
  id: "",
  coupleId: "",
  pairKey: "",
  species: "dog",
  name: "\u0411\u0443\u0441\u0438\u043D\u043A\u0430",
  nameStatus: "confirmed",
  nameProposedBy: void 0,
  isOnboardingCompleted: false,
  hunger: 85,
  joy: 90,
  energy: 65,
  cleanliness: 80,
  mood: "happy",
  level: 1,
  experience: 0,
  weightKg: "1.20",
  lastFedAt: (/* @__PURE__ */ new Date()).toISOString(),
  lastPlayedAt: (/* @__PURE__ */ new Date()).toISOString(),
  lastRestedAt: (/* @__PURE__ */ new Date()).toISOString(),
  lastWashedAt: (/* @__PURE__ */ new Date()).toISOString(),
  lastInteractionAt: (/* @__PURE__ */ new Date()).toISOString(),
  lastActionBy: void 0,
  createdAt: (/* @__PURE__ */ new Date()).toISOString(),
  updatedAt: (/* @__PURE__ */ new Date()).toISOString()
};
function applySpeciesBonus(species, gains) {
  const base = {
    hunger: gains.hunger ?? 0,
    joy: gains.joy ?? 0,
    energy: gains.energy ?? 0,
    cleanliness: gains.cleanliness ?? 0
  };
  if (species === "dog" && base.energy > 0) base.energy = Math.round(base.energy * 1.15);
  if (species === "cat" && base.joy > 0) base.joy = Math.round(base.joy * 1.15);
  return base;
}
function calcDuoSynergy(todayActors) {
  const uniq = new Set(todayActors.map((a) => String(a).toLowerCase()));
  return Math.min(100, 50 + 25 * Math.min(2, uniq.size));
}
function applyDecay(state) {
  const now = /* @__PURE__ */ new Date();
  const lastInteraction = new Date(state.lastInteractionAt);
  const hoursElapsed = Math.max(0, (now.getTime() - lastInteraction.getTime()) / (1e3 * 60 * 60));
  if (hoursElapsed < 0.1) return state;
  const decayed = { ...state };
  decayed.hunger = Math.max(0, state.hunger - Math.floor(hoursElapsed * 5));
  decayed.joy = Math.max(0, state.joy - Math.floor(hoursElapsed * 3));
  decayed.cleanliness = Math.max(0, state.cleanliness - Math.floor(hoursElapsed * 4));
  const hoursSinceRest = (now.getTime() - new Date(state.lastRestedAt).getTime()) / (1e3 * 60 * 60);
  if (hoursSinceRest > 1) {
    decayed.energy = Math.max(0, state.energy - Math.floor(hoursElapsed * 2));
  }
  decayed.mood = deriveMood(decayed);
  decayed.lastInteractionAt = now.toISOString();
  decayed.updatedAt = now.toISOString();
  return decayed;
}
function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}
function deriveMood(state) {
  const criticalNeeds = [
    { mood: "dirty", val: state.cleanliness },
    { mood: "sleepy", val: state.energy },
    { mood: "hungry", val: state.hunger }
  ];
  criticalNeeds.sort((a, b) => a.val - b.val);
  if (criticalNeeds[0].val < 35) {
    return criticalNeeds[0].mood;
  }
  if (state.joy >= 75) return "playful";
  return "happy";
}
function getXPForLevel(level) {
  return level * 100;
}
function checkLevelUp(state) {
  let newState = { ...state };
  let levelUp = false;
  while (newState.experience >= getXPForLevel(newState.level)) {
    newState.level += 1;
    levelUp = true;
  }
  return { state: newState, levelUp };
}
async function getCoupleInfo(userLogin) {
  const cleanLogin = userLogin.toLowerCase().trim().replace(/^@/, "");
  if (isSqlConfigured() && db) {
    try {
      const userRow = await db.select().from(users).where(eq9(users.login, cleanLogin)).limit(1);
      if (userRow.length && userRow[0].partnerLogin) {
        const partnerLogin2 = userRow[0].partnerLogin.toLowerCase().trim().replace(/^@/, "");
        const pairKey2 = getPairKey(cleanLogin, partnerLogin2);
        const partnerUser = await db.select().from(users).where(eq9(users.login, partnerLogin2)).limit(1);
        if (partnerUser.length) {
          const coupleRow = await db.select().from(couples).where(
            or5(
              and5(eq9(couples.user1Id, userRow[0].id), eq9(couples.user2Id, partnerUser[0].id)),
              and5(eq9(couples.user1Id, partnerUser[0].id), eq9(couples.user2Id, userRow[0].id))
            )
          ).limit(1);
          let coupleId;
          if (coupleRow.length) {
            coupleId = coupleRow[0].id;
          } else {
            coupleId = pairKey2;
            try {
              await db.insert(couples).values({
                id: pairKey2,
                user1Id: userRow[0].id,
                user2Id: partnerUser[0].id,
                startDate: (/* @__PURE__ */ new Date()).toISOString().split("T")[0]
              }).onConflictDoNothing();
            } catch (err) {
              logger.warn("getCoupleInfo: failed to ensure couples row", { pairKey: pairKey2, err });
            }
          }
          return { coupleId, pairKey: pairKey2, userId: userRow[0].id };
        }
      }
    } catch (err) {
      if (isProd6()) {
        logger.error("getCoupleInfo SQL failed in production", err);
        throw { status: 503, message: "\u0411\u0430\u0437\u0430 \u0434\u0430\u043D\u043D\u044B\u0445 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430" };
      }
    }
  }
  if (isProd6()) return null;
  const devUser = await findUserByLogin(cleanLogin);
  if (!devUser?.partnerLogin) return null;
  const partnerLogin = devUser.partnerLogin.toLowerCase().trim().replace(/^@/, "");
  const pairKey = getPairKey(cleanLogin, partnerLogin);
  return { coupleId: pairKey, pairKey, userId: devUser.id || cleanLogin };
}
function toIsoString(v) {
  try {
    return v instanceof Date ? v.toISOString() : new Date(String(v)).toISOString();
  } catch {
    return (/* @__PURE__ */ new Date()).toISOString();
  }
}
function normalizePetRow(row) {
  const pet = { ...row };
  for (const k of ["lastFedAt", "lastPlayedAt", "lastRestedAt", "lastWashedAt", "lastInteractionAt", "createdAt", "updatedAt"]) {
    pet[k] = toIsoString(row[k]);
  }
  return pet;
}
async function calcTodaySynergy(coupleId) {
  const dayStart = /* @__PURE__ */ new Date();
  dayStart.setHours(0, 0, 0, 0);
  const dayStartIso = dayStart.toISOString();
  if (!isSqlConfigured() || !db) {
    if (isProd6()) return 50;
    const store = readEmergencyFile();
    const actors = (store.coupleEvents || []).filter((e) => e.coupleId === coupleId && e.eventType === "pet_action" && String(e.createdAt || "") >= dayStartIso).map((e) => String(e.senderLogin || ""));
    return calcDuoSynergy(actors);
  }
  try {
    const rows = await db.select({ senderLogin: coupleEvents.senderLogin }).from(coupleEvents).where(
      and5(
        eq9(coupleEvents.coupleId, coupleId),
        eq9(coupleEvents.eventType, "pet_action"),
        gte2(coupleEvents.createdAt, dayStartIso)
      )
    );
    return calcDuoSynergy(rows.map((r) => r.senderLogin));
  } catch {
    return 50;
  }
}
async function getPetState(userLogin) {
  const coupleInfo = await getCoupleInfo(userLogin);
  if (!coupleInfo) {
    throw { status: 403, message: "\u0412\u044B \u043D\u0435 \u0441\u043E\u0441\u0442\u043E\u0438\u0442\u0435 \u0432 \u043F\u0430\u0440\u0435" };
  }
  if (!isSqlConfigured() || !db) {
    if (isProd6()) {
      throw { status: 503, message: "\u0411\u0430\u0437\u0430 \u0434\u0430\u043D\u043D\u044B\u0445 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430" };
    }
    const store = readEmergencyFile();
    const saved = store.couplePets?.[coupleInfo.pairKey];
    if (!saved) {
      return {
        ...DEFAULT_PET_STATE,
        id: crypto10.randomUUID(),
        coupleId: coupleInfo.coupleId,
        pairKey: coupleInfo.pairKey,
        isOnboardingCompleted: false,
        synergy: await calcTodaySynergy(coupleInfo.coupleId)
      };
    }
    const pet = normalizePetRow(saved);
    const decayed = applyDecay(pet);
    if (decayed.hunger !== pet.hunger || decayed.joy !== pet.joy || decayed.energy !== pet.energy || decayed.cleanliness !== pet.cleanliness || decayed.mood !== pet.mood) {
      if (!store.couplePets) store.couplePets = {};
      store.couplePets[coupleInfo.pairKey] = decayed;
      writeEmergencyFile(store);
    }
    return { ...decayed, synergy: await calcTodaySynergy(coupleInfo.coupleId) };
  }
  try {
    const row = await db.select().from(couplePets).where(eq9(couplePets.pairKey, coupleInfo.pairKey)).limit(1);
    if (row.length === 0) {
      return {
        ...DEFAULT_PET_STATE,
        id: crypto10.randomUUID(),
        coupleId: coupleInfo.coupleId,
        pairKey: coupleInfo.pairKey,
        isOnboardingCompleted: false,
        synergy: await calcTodaySynergy(coupleInfo.coupleId)
      };
    }
    const pet = normalizePetRow(row[0]);
    const decayed = applyDecay(pet);
    if (decayed.hunger !== pet.hunger || decayed.joy !== pet.joy || decayed.energy !== pet.energy || decayed.cleanliness !== pet.cleanliness || decayed.mood !== pet.mood) {
      await db.update(couplePets).set({
        hunger: decayed.hunger,
        joy: decayed.joy,
        energy: decayed.energy,
        cleanliness: decayed.cleanliness,
        mood: decayed.mood,
        lastInteractionAt: new Date(decayed.lastInteractionAt).toISOString(),
        updatedAt: new Date(decayed.updatedAt).toISOString()
      }).where(eq9(couplePets.pairKey, coupleInfo.pairKey));
    }
    return { ...decayed, synergy: await calcTodaySynergy(coupleInfo.coupleId) };
  } catch (e) {
    logger.warn("getPetState SQL failed", void 0, e);
    throw { status: 503, message: "\u0411\u0430\u0437\u0430 \u0434\u0430\u043D\u043D\u044B\u0445 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430" };
  }
}
async function createPet(userLogin, species, name) {
  const coupleInfo = await getCoupleInfo(userLogin);
  if (!coupleInfo) {
    throw { status: 403, message: "\u0412\u044B \u043D\u0435 \u0441\u043E\u0441\u0442\u043E\u0438\u0442\u0435 \u0432 \u043F\u0430\u0440\u0435" };
  }
  if (!isSqlConfigured() || !db) {
    if (isProd6()) {
      throw { status: 503, message: "\u0411\u0430\u0437\u0430 \u0434\u0430\u043D\u043D\u044B\u0445 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430" };
    }
    const store = readEmergencyFile();
    if (!store.couplePets) store.couplePets = {};
    const existing = store.couplePets[coupleInfo.pairKey];
    const nowISO2 = (/* @__PURE__ */ new Date()).toISOString();
    if (existing) {
      const updated = normalizePetRow({
        ...existing,
        name: name.trim(),
        species,
        isOnboardingCompleted: true,
        updatedAt: nowISO2
      });
      store.couplePets[coupleInfo.pairKey] = updated;
      writeEmergencyFile(store);
      return {
        success: true,
        state: updated,
        message: `\u{1F389} ${name.trim()} \u0442\u0435\u043F\u0435\u0440\u044C \u0441 \u0432\u0430\u043C\u0438!`,
        levelUp: false,
        expGained: 25
      };
    }
    const newPet2 = {
      id: crypto10.randomUUID(),
      coupleId: coupleInfo.coupleId,
      pairKey: coupleInfo.pairKey,
      species,
      name: name.trim(),
      nameStatus: "confirmed",
      nameProposedBy: coupleInfo.userId,
      isOnboardingCompleted: true,
      hunger: 85,
      joy: 90,
      energy: 65,
      cleanliness: 80,
      mood: "happy",
      level: 1,
      experience: 50,
      weightKg: "1.20",
      lastFedAt: nowISO2,
      lastPlayedAt: nowISO2,
      lastRestedAt: nowISO2,
      lastWashedAt: nowISO2,
      lastInteractionAt: nowISO2,
      lastActionBy: coupleInfo.userId,
      createdAt: nowISO2,
      updatedAt: nowISO2
    };
    store.couplePets[coupleInfo.pairKey] = newPet2;
    writeEmergencyFile(store);
    await logPetEvent(coupleInfo.coupleId, userLogin, "birth", { petName: name.trim(), species });
    await notifyPartner(coupleInfo, userLogin, "pet_birth", { petName: name.trim(), species });
    return {
      success: true,
      state: newPet2,
      message: `\u{1F389} ${name.trim()} \u0440\u043E\u0434\u0438\u043B\u0441\u044F! \u0414\u043E\u0431\u0440\u043E \u043F\u043E\u0436\u0430\u043B\u043E\u0432\u0430\u0442\u044C \u0432 \u0441\u0435\u043C\u044C\u044E!`,
      levelUp: false,
      expGained: 50
    };
  }
  const existingPet = await db.select().from(couplePets).where(eq9(couplePets.pairKey, coupleInfo.pairKey)).limit(1);
  const now = /* @__PURE__ */ new Date();
  const nowISO = now.toISOString();
  if (existingPet.length > 0) {
    await db.update(couplePets).set({
      name: name.trim(),
      species,
      isOnboardingCompleted: true,
      updatedAt: nowISO
    }).where(eq9(couplePets.pairKey, coupleInfo.pairKey));
    const updatedRows = await db.select().from(couplePets).where(eq9(couplePets.pairKey, coupleInfo.pairKey)).limit(1);
    const updatedPet = normalizePetRow(updatedRows[0]);
    return {
      success: true,
      state: updatedPet,
      message: `\u{1F389} ${name.trim()} \u0442\u0435\u043F\u0435\u0440\u044C \u0441 \u0432\u0430\u043C\u0438!`,
      levelUp: false,
      expGained: 25
    };
  }
  const petId = crypto10.randomUUID();
  const newPet = {
    id: petId,
    coupleId: coupleInfo.coupleId,
    pairKey: coupleInfo.pairKey,
    species,
    name: name.trim(),
    nameStatus: "confirmed",
    nameProposedBy: coupleInfo.userId,
    isOnboardingCompleted: true,
    hunger: 85,
    joy: 90,
    energy: 65,
    cleanliness: 80,
    mood: "happy",
    level: 1,
    experience: 50,
    weightKg: "1.20",
    lastFedAt: nowISO,
    lastPlayedAt: nowISO,
    lastRestedAt: nowISO,
    lastWashedAt: nowISO,
    lastInteractionAt: nowISO,
    lastActionBy: coupleInfo.userId,
    createdAt: nowISO,
    updatedAt: nowISO
  };
  try {
    await db.insert(couplePets).values(newPet);
    await awardCoupleXP(coupleInfo.coupleId, 50, "pet_birth");
    await logPetEvent(coupleInfo.coupleId, userLogin, "birth", { petName: name, species });
    await notifyPartner(coupleInfo, userLogin, "pet_birth", { petName: name, species });
    return {
      success: true,
      state: newPet,
      message: `\u{1F389} ${name} \u0440\u043E\u0434\u0438\u043B\u0441\u044F! \u0414\u043E\u0431\u0440\u043E \u043F\u043E\u0436\u0430\u043B\u043E\u0432\u0430\u0442\u044C \u0432 \u0441\u0435\u043C\u044C\u044E!`,
      levelUp: false,
      expGained: 50
    };
  } catch (e) {
    logger.error("createPet error", e);
    console.error("createPet error:", e);
    throw e;
  }
}
async function performPetAction(userLogin, action) {
  const coupleInfo = await getCoupleInfo(userLogin);
  if (!coupleInfo) {
    throw { status: 403, message: "\u0412\u044B \u043D\u0435 \u0441\u043E\u0441\u0442\u043E\u0438\u0442\u0435 \u0432 \u043F\u0430\u0440\u0435" };
  }
  if (!isSqlConfigured() || !db) {
    if (isProd6()) {
      throw { status: 503, message: "\u0411\u0430\u0437\u0430 \u0434\u0430\u043D\u043D\u044B\u0445 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430" };
    }
    const store = readEmergencyFile();
    const existing = store.couplePets?.[coupleInfo.pairKey];
    if (!existing) {
      throw { status: 404, message: "\u041F\u0438\u0442\u043E\u043C\u0435\u0446 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D. \u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u0442\u0435 \u043E\u043D\u0431\u043E\u0440\u0434\u0438\u043D\u0433." };
    }
    let state = applyDecay(normalizePetRow(existing));
    let expGained = 0;
    let actionName = "";
    let emoji = "";
    let gains = { hunger: 0, joy: 0, energy: 0, cleanliness: 0 };
    switch (action) {
      case "feed":
        gains = { hunger: 25, joy: 5, energy: 0, cleanliness: 0 };
        expGained = 15;
        state.lastFedAt = (/* @__PURE__ */ new Date()).toISOString();
        actionName = "\u043F\u043E\u043A\u043E\u0440\u043C\u0438\u043B";
        emoji = "\u{1F353}";
        break;
      case "play":
        gains = { hunger: 0, joy: 20, energy: -10, cleanliness: 0 };
        expGained = 20;
        state.lastPlayedAt = (/* @__PURE__ */ new Date()).toISOString();
        actionName = "\u043F\u043E\u0438\u0433\u0440\u0430\u043B \u0441";
        emoji = "\u{1F3BE}";
        break;
      case "wash":
        gains = { hunger: 0, joy: 0, energy: 0, cleanliness: 25 };
        expGained = 15;
        state.lastWashedAt = (/* @__PURE__ */ new Date()).toISOString();
        actionName = "\u043F\u043E\u043C\u044B\u043B";
        emoji = "\u{1F6C1}";
        break;
      case "sleep":
        gains = { hunger: 0, joy: 0, energy: 35, cleanliness: 0 };
        expGained = 25;
        state.lastRestedAt = (/* @__PURE__ */ new Date()).toISOString();
        actionName = "\u0443\u043B\u043E\u0436\u0438\u043B \u0441\u043F\u0430\u0442\u044C";
        emoji = "\u{1F4A4}";
        break;
      case "hug":
        gains = { hunger: 0, joy: 10, energy: 0, cleanliness: 0 };
        expGained = 10;
        actionName = "\u043E\u0431\u043D\u044F\u043B";
        emoji = "\u{1F917}";
        break;
    }
    const boosted = applySpeciesBonus(state.species, gains);
    state.hunger = clamp(state.hunger + boosted.hunger, 0, 100);
    state.joy = clamp(state.joy + boosted.joy, 0, 100);
    state.energy = clamp(state.energy + boosted.energy, 0, 100);
    state.cleanliness = clamp(state.cleanliness + boosted.cleanliness, 0, 100);
    state.experience += expGained;
    state.lastInteractionAt = (/* @__PURE__ */ new Date()).toISOString();
    state.lastActionBy = coupleInfo.userId;
    state.mood = deriveMood(state);
    state.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    const { state: leveledState, levelUp } = checkLevelUp(state);
    state = leveledState;
    if (!store.couplePets) store.couplePets = {};
    store.couplePets[coupleInfo.pairKey] = state;
    if (!store.coupleEvents) store.coupleEvents = [];
    store.coupleEvents.push({
      id: `${Date.now()}_${crypto10.randomUUID().replace(/-/g, "").slice(0, 6)}`,
      coupleId: coupleInfo.coupleId,
      targetLogin: "",
      senderLogin: userLogin,
      eventType: "pet_action",
      payload: { action, petName: state.name, level: state.level, mood: state.mood, expGained },
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    writeEmergencyFile(store);
    await notifyPartner(coupleInfo, userLogin, `pet_${action}`, {
      petName: state.name,
      action,
      expGained
    });
    return {
      success: true,
      state,
      message: getActionMessage(action, levelUp, actionName, emoji),
      levelUp,
      expGained
    };
  }
  try {
    const result = await db.transaction(async (tx) => {
      const row = await tx.select().from(couplePets).where(eq9(couplePets.pairKey, coupleInfo.pairKey)).limit(1);
      if (row.length === 0) {
        throw { status: 404, message: "\u041F\u0438\u0442\u043E\u043C\u0435\u0446 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D. \u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u0442\u0435 \u043E\u043D\u0431\u043E\u0440\u0434\u0438\u043D\u0433." };
      }
      let state = applyDecay(normalizePetRow(row[0]));
      let expGained = 0;
      let actionName = "";
      let emoji = "";
      let gains = { hunger: 0, joy: 0, energy: 0, cleanliness: 0 };
      switch (action) {
        case "feed":
          gains = { hunger: 25, joy: 5, energy: 0, cleanliness: 0 };
          expGained = 15;
          state.lastFedAt = (/* @__PURE__ */ new Date()).toISOString();
          actionName = "\u043F\u043E\u043A\u043E\u0440\u043C\u0438\u043B";
          emoji = "\u{1F353}";
          break;
        case "play":
          gains = { hunger: 0, joy: 20, energy: -10, cleanliness: 0 };
          expGained = 20;
          state.lastPlayedAt = (/* @__PURE__ */ new Date()).toISOString();
          actionName = "\u043F\u043E\u0438\u0433\u0440\u0430\u043B \u0441";
          emoji = "\u{1F3BE}";
          break;
        case "wash":
          gains = { hunger: 0, joy: 0, energy: 0, cleanliness: 25 };
          expGained = 15;
          state.lastWashedAt = (/* @__PURE__ */ new Date()).toISOString();
          actionName = "\u043F\u043E\u043C\u044B\u043B";
          emoji = "\u{1F6C1}";
          break;
        case "sleep":
          gains = { hunger: 0, joy: 0, energy: 35, cleanliness: 0 };
          expGained = 25;
          state.lastRestedAt = (/* @__PURE__ */ new Date()).toISOString();
          actionName = "\u0443\u043B\u043E\u0436\u0438\u043B \u0441\u043F\u0430\u0442\u044C";
          emoji = "\u{1F4A4}";
          break;
        case "hug":
          gains = { hunger: 0, joy: 10, energy: 0, cleanliness: 0 };
          expGained = 10;
          actionName = "\u043E\u0431\u043D\u044F\u043B";
          emoji = "\u{1F917}";
          break;
      }
      const boosted = applySpeciesBonus(state.species, gains);
      state.hunger = clamp(state.hunger + boosted.hunger, 0, 100);
      state.joy = clamp(state.joy + boosted.joy, 0, 100);
      state.energy = clamp(state.energy + boosted.energy, 0, 100);
      state.cleanliness = clamp(state.cleanliness + boosted.cleanliness, 0, 100);
      state.experience += expGained;
      state.lastInteractionAt = (/* @__PURE__ */ new Date()).toISOString();
      state.lastActionBy = coupleInfo.userId;
      state.mood = deriveMood(state);
      state.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
      const { state: leveledState, levelUp } = checkLevelUp(state);
      state = leveledState;
      await tx.update(couplePets).set(state).where(eq9(couplePets.pairKey, coupleInfo.pairKey));
      const eventId = `${Date.now()}_${crypto10.randomUUID().replace(/-/g, "").slice(0, 6)}`;
      await tx.insert(coupleEvents).values({
        id: eventId,
        coupleId: coupleInfo.coupleId,
        targetLogin: "",
        senderLogin: userLogin,
        eventType: "pet_action",
        payload: { action, petName: state.name, level: state.level, mood: state.mood, expGained },
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      });
      return { state, expGained, levelUp, actionName, emoji };
    });
    await awardCoupleXP(coupleInfo.coupleId, result.expGained, `pet_${action}`);
    await notifyPartner(coupleInfo, userLogin, `pet_${action}`, {
      petName: result.state.name,
      action,
      expGained: result.expGained
    });
    return {
      success: true,
      state: result.state,
      message: getActionMessage(action, result.levelUp, result.actionName, result.emoji),
      levelUp: result.levelUp,
      expGained: result.expGained
    };
  } catch (e) {
    logger.error("performPetAction error", e);
    throw e;
  }
}
async function proposePetName(userLogin, name) {
  const coupleInfo = await getCoupleInfo(userLogin);
  if (!coupleInfo) throw { status: 403, message: "\u0412\u044B \u043D\u0435 \u0441\u043E\u0441\u0442\u043E\u0438\u0442\u0435 \u0432 \u043F\u0430\u0440\u0435" };
  const trimmedName = name.trim();
  if (!trimmedName) throw { status: 400, message: "\u0418\u043C\u044F \u043D\u0435 \u043C\u043E\u0436\u0435\u0442 \u0431\u044B\u0442\u044C \u043F\u0443\u0441\u0442\u044B\u043C" };
  if (!isSqlConfigured() || !db) {
    if (isProd6()) throw { status: 503, message: "\u0411\u0430\u0437\u0430 \u0434\u0430\u043D\u043D\u044B\u0445 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430" };
    const store = readEmergencyFile();
    const existing = store.couplePets?.[coupleInfo.pairKey];
    if (!existing) throw { status: 404, message: "\u041F\u0438\u0442\u043E\u043C\u0435\u0446 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D" };
    const updated = normalizePetRow({
      ...existing,
      name: trimmedName,
      nameStatus: "pending_partner",
      nameProposedBy: coupleInfo.userId,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    if (!store.couplePets) store.couplePets = {};
    store.couplePets[coupleInfo.pairKey] = updated;
    writeEmergencyFile(store);
    await notifyPartner(coupleInfo, userLogin, "pet_name_proposed", {
      proposedName: trimmedName,
      proposedBy: userLogin
    });
    return { success: true, state: updated };
  }
  const now = /* @__PURE__ */ new Date();
  try {
    const result = await db.update(couplePets).set({
      name: trimmedName,
      nameStatus: "pending_partner",
      nameProposedBy: coupleInfo.userId,
      updatedAt: now.toISOString()
    }).where(eq9(couplePets.pairKey, coupleInfo.pairKey)).returning();
    const state = result.length ? normalizePetRow(result[0]) : void 0;
    if (!state) throw { status: 404, message: "\u041F\u0438\u0442\u043E\u043C\u0435\u0446 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D" };
    await notifyPartner(coupleInfo, userLogin, "pet_name_proposed", {
      proposedName: trimmedName,
      proposedBy: userLogin
    });
    return { success: true, state };
  } catch (e) {
    logger.error("proposePetName error", e);
    throw e;
  }
}
async function confirmPetName(userLogin, confirm) {
  const coupleInfo = await getCoupleInfo(userLogin);
  if (!coupleInfo) throw { status: 403, message: "\u0412\u044B \u043D\u0435 \u0441\u043E\u0441\u0442\u043E\u0438\u0442\u0435 \u0432 \u043F\u0430\u0440\u0435" };
  if (!isSqlConfigured() || !db) {
    if (isProd6()) throw { status: 503, message: "\u0411\u0430\u0437\u0430 \u0434\u0430\u043D\u043D\u044B\u0445 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430" };
    const store = readEmergencyFile();
    const existing = store.couplePets?.[coupleInfo.pairKey];
    if (!existing) throw { status: 404, message: "\u041F\u0438\u0442\u043E\u043C\u0435\u0446 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D" };
    const updated = normalizePetRow({
      ...existing,
      nameStatus: confirm ? "confirmed" : "pending_partner",
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    if (!store.couplePets) store.couplePets = {};
    store.couplePets[coupleInfo.pairKey] = updated;
    writeEmergencyFile(store);
    return { success: true, state: updated };
  }
  const now = /* @__PURE__ */ new Date();
  try {
    const result = await db.update(couplePets).set({
      nameStatus: confirm ? "confirmed" : "pending_partner",
      updatedAt: now.toISOString()
    }).where(eq9(couplePets.pairKey, coupleInfo.pairKey)).returning();
    const state = result.length ? normalizePetRow(result[0]) : void 0;
    if (!state) throw { status: 404, message: "\u041F\u0438\u0442\u043E\u043C\u0435\u0446 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D" };
    return { success: true, state };
  } catch (e) {
    logger.error("confirmPetName error", e);
    throw e;
  }
}
async function switchPetSpecies(userLogin, species) {
  const coupleInfo = await getCoupleInfo(userLogin);
  if (!coupleInfo) throw { status: 403, message: "\u0412\u044B \u043D\u0435 \u0441\u043E\u0441\u0442\u043E\u0438\u0442\u0435 \u0432 \u043F\u0430\u0440\u0435" };
  if (!isSqlConfigured() || !db) {
    if (isProd6()) throw { status: 503, message: "\u0411\u0430\u0437\u0430 \u0434\u0430\u043D\u043D\u044B\u0445 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430" };
    const store = readEmergencyFile();
    const existing = store.couplePets?.[coupleInfo.pairKey];
    if (!existing) throw { status: 404, message: "\u041F\u0438\u0442\u043E\u043C\u0435\u0446 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D" };
    const updated = normalizePetRow({
      ...existing,
      species,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    if (!store.couplePets) store.couplePets = {};
    store.couplePets[coupleInfo.pairKey] = updated;
    writeEmergencyFile(store);
    return { success: true, state: updated };
  }
  const now = /* @__PURE__ */ new Date();
  try {
    const result = await db.update(couplePets).set({
      species,
      updatedAt: now.toISOString()
    }).where(eq9(couplePets.pairKey, coupleInfo.pairKey)).returning();
    const state = result.length ? normalizePetRow(result[0]) : void 0;
    if (!state) throw { status: 404, message: "\u041F\u0438\u0442\u043E\u043C\u0435\u0446 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D" };
    return { success: true, state };
  } catch (e) {
    logger.error("switchPetSpecies error", e);
    throw e;
  }
}
async function awardCoupleXP(coupleId, xp, _reason) {
  if (!isSqlConfigured() || !db) return;
  if (!coupleId || typeof xp !== "number" || !Number.isFinite(xp) || xp <= 0) return;
  try {
    await db.update(couples).set({
      xpPoints: sql4`COALESCE(${couples.xpPoints}, 0) + ${xp}`
    }).where(eq9(couples.id, coupleId));
  } catch (e) {
    logger.warn("awardCoupleXP failed", void 0, e);
  }
}
async function logPetEvent(coupleId, userLogin, eventType, payload) {
  const eventId = `${Date.now()}_${crypto10.randomUUID().replace(/-/g, "").slice(0, 6)}`;
  const nowIso = (/* @__PURE__ */ new Date()).toISOString();
  if (!isSqlConfigured() || !db) {
    if (isProd6()) return;
    const store = readEmergencyFile();
    if (!store.coupleEvents) store.coupleEvents = [];
    store.coupleEvents.push({
      id: eventId,
      coupleId,
      targetLogin: "",
      senderLogin: userLogin,
      eventType: "pet_action",
      payload: { ...payload, eventType },
      createdAt: nowIso
    });
    writeEmergencyFile(store);
    return;
  }
  try {
    await db.insert(coupleEvents).values({
      id: eventId,
      coupleId,
      targetLogin: "",
      senderLogin: userLogin,
      eventType: "pet_action",
      payload: { ...payload, eventType },
      createdAt: nowIso
    });
  } catch (e) {
    logger.warn("logPetEvent failed", void 0, e);
  }
}
async function notifyPartner(coupleInfo, userLogin, eventType, payload) {
  try {
    let partnerLogin;
    if (isSqlConfigured() && db) {
      const userRow = await db.select().from(users).where(eq9(users.id, coupleInfo.userId)).limit(1);
      partnerLogin = userRow[0]?.partnerLogin;
    } else if (!isProd6()) {
      const devUser = await findUserByLogin(userLogin);
      partnerLogin = devUser?.partnerLogin;
    }
    if (!partnerLogin) return;
    sendSSEEventToUser(partnerLogin, "pet_updated", {
      coupleId: coupleInfo.coupleId,
      eventType,
      payload,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  } catch (e) {
    logger.warn("notifyPartner failed", void 0, e);
  }
}
function getActionMessage(action, levelUp, actionName, emoji) {
  if (levelUp) return `\u{1F389} \u0423\u0440\u043E\u0432\u0435\u043D\u044C \u043F\u043E\u0432\u044B\u0448\u0435\u043D! ${emoji}`;
  const messages = {
    feed: `${emoji} \u041D\u044F\u043C-\u043D\u044F\u043C! \u0421\u044B\u0442\u043E\u0441\u0442\u044C \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0430`,
    play: `${emoji} \u0412\u0435\u0441\u0435\u043B\u043E! \u0420\u0430\u0434\u043E\u0441\u0442\u044C \u0432\u044B\u0440\u043E\u0441\u043B\u0430`,
    wash: `${emoji} \u0427\u0438\u0441\u0442\u043E\u0442\u0430 \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0430! \u041F\u0443\u0437\u044B\u0440\u0438\u043A\u0438...`,
    sleep: `${emoji} \u0421\u043B\u0430\u0434\u043A\u0438\u0445 \u0441\u043D\u043E\u0432... \u042D\u043D\u0435\u0440\u0433\u0438\u044F \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0430`,
    hug: `${emoji} \u041E\u0431\u043D\u0438\u043C\u0430\u0448\u043A\u0438! \u0420\u0430\u0434\u043E\u0441\u0442\u044C \u0432\u044B\u0440\u043E\u0441\u043B\u0430`
  };
  return messages[action] || "\u0414\u0435\u0439\u0441\u0442\u0432\u0438\u0435 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043E";
}

// src/server/modules/pet/pet.routes.ts
var petRouter = Router4();
var handleGetPetState = async (req, res, next) => {
  try {
    const login = req.user?.login;
    if (!login) {
      return res.status(401).json({ error: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F" });
    }
    const state = await getPetState(login);
    return res.json(state);
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u0438\u044F \u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u044F \u043F\u0438\u0442\u043E\u043C\u0446\u0430", err);
    next(err);
  }
};
petRouter.get("/", requireAuth, handleGetPetState);
petRouter.get("/state", requireAuth, handleGetPetState);
petRouter.post("/birth", requireAuth, validateBody(petBirthSchema), async (req, res, next) => {
  try {
    const login = req.user?.login;
    if (!login) {
      return res.status(401).json({ error: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F" });
    }
    const { species, name } = req.body;
    const result = await createPet(login, species, name);
    return res.json(result);
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0441\u043E\u0437\u0434\u0430\u043D\u0438\u044F \u043F\u0438\u0442\u043E\u043C\u0446\u0430", err);
    next(err);
  }
});
petRouter.post("/action", requireAuth, validateBody(petActionSchema), async (req, res, next) => {
  try {
    const login = req.user?.login;
    if (!login) {
      return res.status(401).json({ error: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F" });
    }
    const { action } = req.body;
    const result = await performPetAction(login, action);
    return res.json(result);
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u0438\u044F \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F \u043F\u0438\u0442\u043E\u043C\u0446\u0430", err);
    next(err);
  }
});
petRouter.post("/propose-name", requireAuth, validateBody(petProposeNameSchema), async (req, res, next) => {
  try {
    const login = req.user?.login;
    if (!login) {
      return res.status(401).json({ error: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F" });
    }
    const { name } = req.body;
    const result = await proposePetName(login, name);
    return res.json(result);
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u044F \u0438\u043C\u0435\u043D\u0438", err);
    next(err);
  }
});
petRouter.post("/confirm-name", requireAuth, validateBody(petConfirmNameSchema), async (req, res, next) => {
  try {
    const login = req.user?.login;
    if (!login) {
      return res.status(401).json({ error: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F" });
    }
    const { confirm } = req.body;
    const result = await confirmPetName(login, confirm);
    return res.json(result);
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u044F \u0438\u043C\u0435\u043D\u0438", err);
    next(err);
  }
});
petRouter.patch("/switch", requireAuth, validateBody(petSwitchSchema), async (req, res, next) => {
  try {
    const login = req.user?.login;
    if (!login) {
      return res.status(401).json({ error: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F" });
    }
    const { species } = req.body;
    const result = await switchPetSpecies(login, species);
    return res.json(result);
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0441\u043C\u0435\u043D\u044B \u0432\u0438\u0434\u0430 \u043F\u0438\u0442\u043E\u043C\u0446\u0430", err);
    next(err);
  }
});

// src/server/modules/chat/chat.routes.ts
import { Router as Router5 } from "express";
init_storageService();

// src/server/shared/validators/chat.validator.ts
import { z as z5 } from "zod";
var chatMessageCreateSchema = z5.object({
  coupleId: z5.string().min(1).max(100).optional(),
  senderLogin: z5.string().max(50).optional(),
  role: z5.enum(["partner1", "partner2"]).optional(),
  mode: z5.string().max(20).optional(),
  content: z5.string().trim().min(1, "\u0421\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0435 \u043D\u0435 \u043C\u043E\u0436\u0435\u0442 \u0431\u044B\u0442\u044C \u043F\u0443\u0441\u0442\u044B\u043C").max(2e3, "\u0421\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0435 \u0441\u043B\u0438\u0448\u043A\u043E\u043C \u0434\u043B\u0438\u043D\u043D\u043E\u0435")
});
var aiChatMessageSchema = z5.object({
  messages: z5.array(
    z5.object({
      role: z5.string().min(1).max(20),
      content: z5.string().min(1).max(4e3)
    })
  ).min(1, "\u0421\u043F\u0438\u0441\u043E\u043A \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0439 \u043D\u0435 \u043C\u043E\u0436\u0435\u0442 \u0431\u044B\u0442\u044C \u043F\u0443\u0441\u0442\u044B\u043C"),
  userLogin: loginSchema.optional(),
  context: z5.record(z5.string(), z5.unknown()).optional(),
  coupleContext: z5.record(z5.string(), z5.unknown()).optional(),
  currentPartner: z5.record(z5.string(), z5.unknown()).optional()
});
var aiReportSchema = z5.object({
  coupleProfile: z5.record(z5.string(), z5.unknown()).optional(),
  radarScores: z5.record(z5.string(), z5.unknown()).optional()
});
var aiDateIdeaSchema = z5.object({
  budget: z5.string().max(50).optional(),
  vibe: z5.string().max(50).optional(),
  location: z5.string().max(100).optional()
});

// src/server/modules/chat/safety.filter.ts
var EMERGENCY_PATTERNS = [
  /суицид|покончить с собой|не хочу жить|убить себя|спрыгнуть/i,
  /бьет меня|ударил|душит|угрожает расправой|боюсь за свою жизнь|домашнее насилие/i,
  /самоповрежден|режу вены|причинить себе вред|наглотаться таблеток/i
];
function evaluateSafetyRisk(text2) {
  const isTriggered = EMERGENCY_PATTERNS.some((pattern) => pattern.test(text2 || ""));
  if (!isTriggered) {
    return { hasRisk: false };
  }
  return {
    hasRisk: true,
    systemNotice: "\u042F \u0447\u0443\u0432\u0441\u0442\u0432\u0443\u044E, \u043A\u0430\u043A \u0432\u0430\u043C \u0442\u044F\u0436\u0435\u043B\u043E \u0438 \u043D\u0435\u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E \u043F\u0440\u044F\u043C\u043E \u0441\u0435\u0439\u0447\u0430\u0441. \u041A\u0430\u043A \u0430\u043B\u0433\u043E\u0440\u0438\u0442\u043C, \u044F \u043D\u0435 \u0438\u043C\u0435\u044E \u043F\u0440\u0430\u0432\u0430 \u0438 \u043A\u0432\u0430\u043B\u0438\u0444\u0438\u043A\u0430\u0446\u0438\u0438 \u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u044D\u043A\u0441\u0442\u0440\u0435\u043D\u043D\u0443\u044E \u043A\u0440\u0438\u0437\u0438\u0441\u043D\u0443\u044E \u043F\u043E\u043C\u043E\u0449\u044C. \u041F\u043E\u0436\u0430\u043B\u0443\u0439\u0441\u0442\u0430, \u0441\u0432\u044F\u0436\u0438\u0442\u0435\u0441\u044C \u0441\u043E \u0441\u043F\u0435\u0446\u0438\u0430\u043B\u0438\u0441\u0442\u0430\u043C\u0438, \u043A\u043E\u0442\u043E\u0440\u044B\u0435 \u043C\u043E\u0433\u0443\u0442 \u043F\u043E\u043C\u043E\u0447\u044C \u043D\u0435\u043C\u0435\u0434\u043B\u0435\u043D\u043D\u043E:\n\n\u2022 \u0415\u0434\u0438\u043D\u044B\u0439 \u0442\u0435\u043B\u0435\u0444\u043E\u043D \u0434\u043E\u0432\u0435\u0440\u0438\u044F: 8-800-2000-122 (\u0431\u0435\u0441\u043F\u043B\u0430\u0442\u043D\u043E, \u0430\u043D\u043E\u043D\u0438\u043C\u043D\u043E, \u043A\u0440\u0443\u0433\u043B\u043E\u0441\u0443\u0442\u043E\u0447\u043D\u043E)\n\u2022 \u041A\u0440\u0438\u0437\u0438\u0441\u043D\u044B\u0439 \u0446\u0435\u043D\u0442\u0440 \u043F\u043E\u043C\u043E\u0449\u0438: 8-800-7000-600\n\u2022 \u041D\u0435\u043E\u0442\u043B\u043E\u0436\u043D\u0430\u044F \u043F\u0441\u0438\u0445\u043E\u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u0430\u044F \u043F\u043E\u043C\u043E\u0449\u044C: 051 (\u0441 \u0433\u043E\u0440\u043E\u0434\u0441\u043A\u043E\u0433\u043E) \u0438\u043B\u0438 +7 (495) 051\n\n\u0421\u0434\u0435\u043B\u0430\u0439\u0442\u0435 \u044D\u0442\u043E\u0442 \u0448\u0430\u0433 \u0440\u0430\u0434\u0438 \u0432\u0430\u0448\u0435\u0439 \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u0438. \u0412\u044B \u043D\u0435 \u043E\u0434\u043D\u0438."
  };
}

// src/utils/testInsights.ts
function aggregateCategoryScores(test, answers) {
  const totals = {};
  if (!test?.questions || !answers) return totals;
  for (const q of test.questions) {
    const val = answers[q.id];
    if (val === void 0 || val === null) continue;
    if (typeof val === "object") {
      for (const [k, pts] of Object.entries(val)) {
        const num = Number(pts);
        if (Number.isFinite(num)) {
          totals[k] = (totals[k] || 0) + num;
        }
      }
      continue;
    }
    const opt = q.options?.find((o) => String(o.value) === String(val));
    if (opt?.categoryScores) {
      for (const [k, pts] of Object.entries(opt.categoryScores)) {
        totals[k] = (totals[k] || 0) + Number(pts || 0);
      }
    }
  }
  return totals;
}
function getTopKey(scores, fallback) {
  const entries = Object.entries(scores);
  if (entries.length === 0) return fallback;
  entries.sort((a, b) => b[1] - a[1]);
  return entries[0][0];
}
function computePersonalTestInsight(test, answers) {
  const testId = test.id;
  const scores = aggregateCategoryScores(test, answers || {});
  const valuesList = Object.values(answers || {}).map(
    (v) => typeof v === "object" && v !== null ? JSON.stringify(v) : String(v)
  );
  const rawStr = valuesList.join(" ").toLowerCase();
  if (testId === "TEST-S2" || test.slug === "five-love-languages") {
    const langScores = {
      words: scores.words || 0,
      time: scores.time || 0,
      acts: scores.acts || 0,
      touch: scores.touch || 0,
      gifts: scores.gifts || 0
    };
    Object.values(answers || {}).forEach((val) => {
      if (typeof val === "object" && val !== null) {
        langScores.words += Number(val.words || 0);
        langScores.time += Number(val.time || 0);
        langScores.acts += Number(val.acts || 0);
        langScores.touch += Number(val.touch || 0);
        langScores.gifts += Number(val.gifts || 0);
      } else {
        const s = String(val).toLowerCase();
        if (s.includes("words")) langScores.words += 5;
        if (s.includes("time")) langScores.time += 5;
        if (s.includes("acts")) langScores.acts += 5;
        if (s.includes("touch")) langScores.touch += 5;
        if (s.includes("gifts")) langScores.gifts += 5;
      }
    });
    const sorted = Object.entries(langScores).sort((a, b) => b[1] - a[1]);
    const winner = sorted[0]?.[1] > 0 ? sorted[0][0] : "time";
    const second = sorted[1]?.[1] > 0 ? sorted[1][0] : null;
    const labels = {
      words: "\u0421\u043B\u043E\u0432\u0430 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u043A\u0438",
      time: "\u041A\u0430\u0447\u0435\u0441\u0442\u0432\u0435\u043D\u043D\u043E\u0435 \u0432\u0440\u0435\u043C\u044F",
      acts: "\u041F\u043E\u043C\u043E\u0449\u044C \u0438 \u0434\u0435\u043B\u0430",
      touch: "\u041F\u0440\u0438\u043A\u043E\u0441\u043D\u043E\u0432\u0435\u043D\u0438\u044F",
      gifts: "\u041F\u043E\u0434\u0430\u0440\u043A\u0438 \u0438 \u0437\u043D\u0430\u043A\u0438 \u0432\u043D\u0438\u043C\u0430\u043D\u0438\u044F"
    };
    const secondaryNote = second ? ` (\u0432\u0442\u043E\u0440\u043E\u0439 \u043A\u0430\u043D\u0430\u043B: ${labels[second]})` : "";
    const map = {
      words: {
        archetype: "\u0421\u043B\u043E\u0432\u0430 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u043A\u0438",
        archetypeEmoji: "\u{1F4AC}",
        topTrait: `\u0421\u043B\u043E\u0432\u0430 \u043F\u0440\u0438\u0437\u043D\u0430\u043D\u0438\u044F${secondaryNote}`,
        insight: "\u0418\u0441\u043A\u0440\u0435\u043D\u043D\u0438\u0435 \u043A\u043E\u043C\u043F\u043B\u0438\u043C\u0435\u043D\u0442\u044B, \u0431\u043B\u0430\u0433\u043E\u0434\u0430\u0440\u043D\u043E\u0441\u0442\u044C \u0438 \u0442\u0451\u043F\u043B\u044B\u0435 \u0441\u043B\u043E\u0432\u0430 \u043D\u0430\u043F\u043E\u043B\u043D\u044F\u044E\u0442 \u0432\u0430\u0441 \u0441\u0438\u043B\u044C\u043D\u0435\u0435 \u0432\u0441\u0435\u0433\u043E. \u041A\u0440\u0438\u0442\u0438\u043A\u0430 \u0438 \u0440\u0435\u0437\u043A\u0438\u0439 \u0442\u043E\u043D \u0440\u0430\u043D\u044F\u0442 \u043E\u0441\u043E\u0431\u0435\u043D\u043D\u043E \u0433\u043B\u0443\u0431\u043E\u043A\u043E.",
        partnerTip: "\u0427\u0430\u0449\u0435 \u043F\u0440\u043E\u0433\u043E\u0432\u0430\u0440\u0438\u0432\u0430\u0439\u0442\u0435 \u0432\u0441\u043B\u0443\u0445, \u0437\u0430 \u0447\u0442\u043E \u0432\u044B \u0446\u0435\u043D\u0438\u0442\u0435 \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430 \u2014 \u0434\u0430\u0436\u0435 \u043A\u043E\u0440\u043E\u0442\u043A\u043E\u0435 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0435 \u0434\u043D\u0451\u043C \u043C\u0435\u043D\u044F\u0435\u0442 \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043D\u0438\u0435."
      },
      time: {
        archetype: "\u041A\u0430\u0447\u0435\u0441\u0442\u0432\u0435\u043D\u043D\u043E\u0435 \u0432\u0440\u0435\u043C\u044F",
        archetypeEmoji: "\u23F3",
        topTrait: `\u041D\u0435\u0440\u0430\u0437\u0434\u0435\u043B\u044C\u043D\u043E\u0435 \u0432\u043D\u0438\u043C\u0430\u043D\u0438\u0435${secondaryNote}`,
        insight: "\u0413\u043B\u0430\u0432\u043D\u044B\u0439 \u043F\u0440\u0438\u0437\u043D\u0430\u043A \u043B\u044E\u0431\u0432\u0438 \u0434\u043B\u044F \u0432\u0430\u0441 \u2014 \u0436\u0438\u0432\u043E\u0435 \u043F\u0440\u0438\u0441\u0443\u0442\u0441\u0442\u0432\u0438\u0435 \u0440\u044F\u0434\u043E\u043C \u0431\u0435\u0437 \u0442\u0435\u043B\u0435\u0444\u043E\u043D\u043E\u0432, \u043E\u0442\u0432\u043B\u0435\u0447\u0435\u043D\u0438\u0439 \u0438 \u0441\u043F\u0435\u0448\u043A\u0438.",
        partnerTip: "\u0412\u044B\u0434\u0435\u043B\u044F\u0439\u0442\u0435 \u0445\u043E\u0442\u044F \u0431\u044B 20 \u043C\u0438\u043D\u0443\u0442 \u0432\u0435\u0447\u0435\u0440\u043E\u043C \u0442\u043E\u043B\u044C\u043A\u043E \u0434\u0440\u0443\u0433 \u0434\u043B\u044F \u0434\u0440\u0443\u0433\u0430 \u2014 \u0431\u0435\u0437 \u044D\u043A\u0440\u0430\u043D\u043E\u0432 \u0438 \u0440\u0430\u0431\u043E\u0447\u0438\u0445 \u0447\u0430\u0442\u043E\u0432."
      },
      acts: {
        archetype: "\u041F\u043E\u043C\u043E\u0449\u044C \u0438 \u0437\u0430\u0431\u043E\u0442\u0430 \u043D\u0430 \u0434\u0435\u043B\u0435",
        archetypeEmoji: "\u{1F91D}",
        topTrait: `\u0417\u0430\u0431\u043E\u0442\u0430 \u0432 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F\u0445${secondaryNote}`,
        insight: "\u041B\u044E\u0431\u043E\u0432\u044C \u0434\u043B\u044F \u0432\u0430\u0441 \u043E\u0449\u0443\u0449\u0430\u0435\u0442\u0441\u044F \u0432 \u043A\u043E\u043D\u043A\u0440\u0435\u0442\u043D\u044B\u0445 \u043F\u043E\u0441\u0442\u0443\u043F\u043A\u0430\u0445: \u043A\u043E\u0433\u0434\u0430 \u043F\u0430\u0440\u0442\u043D\u0451\u0440 \u0431\u0435\u0440\u0451\u0442 \u043D\u0430 \u0441\u0435\u0431\u044F \u0447\u0430\u0441\u0442\u044C \u0437\u0430\u0431\u043E\u0442 \u0431\u0435\u0437 \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0439.",
        partnerTip: "\u0421\u0434\u0435\u043B\u0430\u0439\u0442\u0435 \u0437\u0430 \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430 \u0442\u043E, \u0447\u0442\u043E \u043E\u0431\u044B\u0447\u043D\u043E \u0435\u0433\u043E \u0443\u0442\u043E\u043C\u043B\u044F\u0435\u0442 \u2014 \u044D\u0442\u043E \u043F\u0440\u043E\u0437\u0432\u0443\u0447\u0438\u0442 \u0433\u0440\u043E\u043C\u0447\u0435 \u043B\u044E\u0431\u044B\u0445 \u0441\u043B\u043E\u0432."
      },
      touch: {
        archetype: "\u041F\u0440\u0438\u043A\u043E\u0441\u043D\u043E\u0432\u0435\u043D\u0438\u044F \u0438 \u0442\u0435\u043F\u043B\u043E",
        archetypeEmoji: "\u{1FAC2}",
        topTrait: `\u0422\u0430\u043A\u0442\u0438\u043B\u044C\u043D\u0430\u044F \u0431\u043B\u0438\u0437\u043E\u0441\u0442\u044C${secondaryNote}`,
        insight: "\u041E\u0431\u044A\u044F\u0442\u0438\u044F, \u043F\u0440\u0438\u043A\u043E\u0441\u043D\u043E\u0432\u0435\u043D\u0438\u044F \u0437\u0430 \u0440\u0443\u043A\u0443 \u0438 \u0444\u0438\u0437\u0438\u0447\u0435\u0441\u043A\u0430\u044F \u0431\u043B\u0438\u0437\u043E\u0441\u0442\u044C \u043C\u0433\u043D\u043E\u0432\u0435\u043D\u043D\u043E \u0432\u043E\u0437\u0432\u0440\u0430\u0449\u0430\u044E\u0442 \u0432\u0430\u043C \u0447\u0443\u0432\u0441\u0442\u0432\u043E \u0441\u043F\u043E\u043A\u043E\u0439\u0441\u0442\u0432\u0438\u044F \u0438 \u043E\u043F\u043E\u0440\u044B.",
        partnerTip: "\u041E\u0431\u043D\u0438\u043C\u0430\u0439\u0442\u0435 \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430 \u043F\u0440\u0438 \u0432\u0441\u0442\u0440\u0435\u0447\u0435 \u043D\u0435 \u043C\u0435\u043D\u044C\u0448\u0435 6 \u0441\u0435\u043A\u0443\u043D\u0434 \u2014 \u044D\u0442\u043E \u0440\u0435\u0430\u043B\u044C\u043D\u043E \u0441\u043D\u0438\u0436\u0430\u0435\u0442 \u0443\u0440\u043E\u0432\u0435\u043D\u044C \u0441\u0442\u0440\u0435\u0441\u0441\u0430."
      },
      gifts: {
        archetype: "\u0417\u043D\u0430\u043A\u0438 \u0432\u043D\u0438\u043C\u0430\u043D\u0438\u044F",
        archetypeEmoji: "\u{1F381}",
        topTrait: `\u0412\u043D\u0438\u043C\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0435 \u0441\u044E\u0440\u043F\u0440\u0438\u0437\u044B${secondaryNote}`,
        insight: "\u0414\u0435\u043B\u043E \u043D\u0435 \u0432 \u0446\u0435\u043D\u0435 \u043F\u043E\u0434\u0430\u0440\u043A\u0430, \u0430 \u0432 \u0442\u043E\u043C, \u0447\u0442\u043E \u043E \u0432\u0430\u0441 \u043F\u043E\u0434\u0443\u043C\u0430\u043B\u0438 \u0437\u0430\u0440\u0430\u043D\u0435\u0435 \u0438 \u0437\u0430\u043F\u043E\u043C\u043D\u0438\u043B\u0438 \u043C\u0430\u043B\u0435\u043D\u044C\u043A\u0443\u044E \u0434\u0435\u0442\u0430\u043B\u044C.",
        partnerTip: "\u0417\u0430\u043F\u0438\u0441\u044B\u0432\u0430\u0439\u0442\u0435 \u043C\u0435\u043B\u043A\u0438\u0435 \u0445\u043E\u0442\u0435\u043B\u043A\u0438 \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430 \u0432 \u041A\u043D\u0438\u0433\u0443 \u0437\u0430\u0431\u043E\u0442\u044B \u0438 \u0440\u0430\u0434\u0443\u0439\u0442\u0435 \u043D\u0435\u043E\u0436\u0438\u0434\u0430\u043D\u043D\u044B\u043C\u0438 \u0441\u044E\u0440\u043F\u0440\u0438\u0437\u0430\u043C\u0438 \u0431\u0435\u0437 \u043F\u043E\u0432\u043E\u0434\u0430."
      }
    };
    return { ...map[winner] || map.time, xpEarned: 100 };
  }
  if (testId === "TEST-S1" || test.slug === "attachment-style") {
    let secure = (scores.security || 0) + (scores.secure || 0);
    let anxious = (scores.anxiety || 0) + (scores.anxious || 0);
    let avoidant = (scores.avoidance || 0) + (scores.avoidant || 0);
    if (rawStr.includes("direct_talk") || rawStr.includes("open_talk") || rawStr.includes("mutual_respect") || rawStr.includes("daily_warmth") || rawStr.includes("welcome_closeness") || rawStr.includes("trust_calm")) {
      secure += 4;
    }
    if (rawStr.includes("anxiety_check") || rawStr.includes("immediate_contact") || rawStr.includes("daily_pings") || rawStr.includes("fear_distance") || rawStr.includes("need_reassurance")) {
      anxious += 4;
    }
    if (rawStr.includes("avoidant_pullback") || rawStr.includes("need_solitude") || rawStr.includes("need_timeout") || rawStr.includes("enjoy_autonomy") || rawStr.includes("need_private_space") || rawStr.includes("withdraw")) {
      avoidant += 4;
    }
    if (anxious >= 12 && anxious >= avoidant && anxious >= secure * 0.65) {
      return {
        archetype: "\u0418\u0449\u0443\u0449\u0438\u0439 \u0431\u043B\u0438\u0437\u043E\u0441\u0442\u0438 (\u0442\u0440\u0435\u0432\u043E\u0436\u043D\u044B\u0439 \u043F\u0430\u0442\u0442\u0435\u0440\u043D)",
        archetypeEmoji: "\u{1F497}",
        topTrait: "\u0412\u044B\u0441\u043E\u043A\u0430\u044F \u0447\u0443\u0432\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u044C \u043A \u0434\u0438\u0441\u0442\u0430\u043D\u0446\u0438\u0438",
        insight: "\u0412\u0430\u043C \u0432\u0430\u0436\u043D\u043E \u0447\u0443\u0432\u0441\u0442\u0432\u043E\u0432\u0430\u0442\u044C \u043F\u0440\u0435\u0434\u0441\u043A\u0430\u0437\u0443\u0435\u043C\u0443\u044E \u044D\u043C\u043E\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u0443\u044E \u0441\u0432\u044F\u0437\u044C. \u041F\u0430\u0443\u0437\u044B \u0438 \u043D\u0435\u0434\u043E\u0441\u043A\u0430\u0437\u0430\u043D\u043D\u043E\u0441\u0442\u044C \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430 \u043C\u043E\u0433\u0443\u0442 \u0432\u044B\u0437\u044B\u0432\u0430\u0442\u044C \u0442\u0440\u0435\u0432\u043E\u0433\u0443 \u0438 \u0436\u0435\u043B\u0430\u043D\u0438\u0435 \u0441\u0440\u043E\u0447\u043D\u043E \u043F\u0440\u043E\u044F\u0441\u043D\u0438\u0442\u044C \u043E\u0442\u043D\u043E\u0448\u0435\u043D\u0438\u044F.",
        partnerTip: "\u0415\u0441\u043B\u0438 \u043D\u0443\u0436\u043D\u043E \u0432\u0440\u0435\u043C\u044F \u043D\u0430 \u043F\u0435\u0440\u0435\u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0443, \u0432\u0441\u0435\u0433\u0434\u0430 \u043E\u0431\u043E\u0437\u043D\u0430\u0447\u0430\u0439\u0442\u0435 \u0441\u0440\u043E\u043A \u0432\u043E\u0437\u0432\u0440\u0430\u0442\u0430: \xAB\u041C\u043D\u0435 \u043D\u0443\u0436\u043D\u043E 20 \u043C\u0438\u043D\u0443\u0442, \u0438 \u044F \u0432\u0435\u0440\u043D\u0443\u0441\u044C \u043A \u0442\u0435\u0431\u0435\xBB.",
        xpEarned: 100
      };
    }
    if (avoidant >= 12 && avoidant > anxious && avoidant >= secure * 0.65) {
      return {
        archetype: "\u0426\u0435\u043D\u044F\u0449\u0438\u0439 \u0430\u0432\u0442\u043E\u043D\u043E\u043C\u0438\u044E (\u0438\u0437\u0431\u0435\u0433\u0430\u044E\u0449\u0438\u0439 \u043F\u0430\u0442\u0442\u0435\u0440\u043D)",
        archetypeEmoji: "\u{1F33F}",
        topTrait: "\u041F\u043E\u0442\u0440\u0435\u0431\u043D\u043E\u0441\u0442\u044C \u0432 \u043B\u0438\u0447\u043D\u043E\u043C \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0435",
        insight: "\u0412 \u043D\u0430\u043F\u0440\u044F\u0436\u0435\u043D\u0438\u0438 \u0432\u044B \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u0430\u0432\u043B\u0438\u0432\u0430\u0435\u0442\u0435\u0441\u044C \u0447\u0435\u0440\u0435\u0437 \u0442\u0438\u0448\u0438\u043D\u0443 \u0438 \u0441\u0430\u043C\u043E\u0441\u0442\u043E\u044F\u0442\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u044C. \u0414\u0430\u0432\u043B\u0435\u043D\u0438\u0435 \u0432 \u043C\u043E\u043C\u0435\u043D\u0442 \u0443\u0441\u0442\u0430\u043B\u043E\u0441\u0442\u0438 \u0437\u0430\u0441\u0442\u0430\u0432\u043B\u044F\u0435\u0442 \u0432\u0430\u0441 \u0437\u0430\u043A\u0440\u044B\u0432\u0430\u0442\u044C\u0441\u044F \u0435\u0449\u0451 \u0441\u0438\u043B\u044C\u043D\u0435\u0435.",
        partnerTip: "\u041D\u0435 \u0432\u043E\u0441\u043F\u0440\u0438\u043D\u0438\u043C\u0430\u0439\u0442\u0435 \u043F\u043E\u0442\u0440\u0435\u0431\u043D\u043E\u0441\u0442\u044C \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430 \u0432 \u043F\u0430\u0443\u0437\u0435 \u043A\u0430\u043A \u0445\u043E\u043B\u043E\u0434\u043D\u043E\u0441\u0442\u044C \u2014 \u043F\u0440\u043E\u0433\u043E\u0432\u0430\u0440\u0438\u0432\u0430\u0439\u0442\u0435, \u043A\u043E\u0433\u0434\u0430 \u0432\u0430\u043C \u043A\u043E\u043C\u0444\u043E\u0440\u0442\u043D\u043E \u0432\u0435\u0440\u043D\u0443\u0442\u044C\u0441\u044F \u043A \u0440\u0430\u0437\u0433\u043E\u0432\u043E\u0440\u0443.",
        xpEarned: 100
      };
    }
    return {
      archetype: "\u041D\u0430\u0434\u0451\u0436\u043D\u0430\u044F \u043F\u0440\u0438\u0432\u044F\u0437\u0430\u043D\u043D\u043E\u0441\u0442\u044C",
      archetypeEmoji: "\u{1F6E1}\uFE0F",
      topTrait: "\u0423\u0441\u0442\u043E\u0439\u0447\u0438\u0432\u043E\u0441\u0442\u044C \u0438 \u043E\u0442\u043A\u0440\u044B\u0442\u043E\u0441\u0442\u044C \u0434\u0438\u0430\u043B\u043E\u0433\u0443",
      insight: "\u0412\u0430\u043C \u043A\u043E\u043C\u0444\u043E\u0440\u0442\u043D\u043E \u0438 \u0432 \u0433\u043B\u0443\u0431\u043E\u043A\u043E\u0439 \u0431\u043B\u0438\u0437\u043E\u0441\u0442\u0438, \u0438 \u0432 \u043B\u0438\u0447\u043D\u043E\u0439 \u0430\u0432\u0442\u043E\u043D\u043E\u043C\u0438\u0438. \u0412\u044B \u0441\u043F\u043E\u0441\u043E\u0431\u043D\u044B \u0433\u043E\u0432\u043E\u0440\u0438\u0442\u044C \u043E \u0441\u0432\u043E\u0438\u0445 \u0447\u0443\u0432\u0441\u0442\u0432\u0430\u0445 \u043F\u0440\u044F\u043C\u043E, \u0431\u0435\u0437 \u043C\u0430\u043D\u0438\u043F\u0443\u043B\u044F\u0446\u0438\u0439 \u0438 \u0443\u0445\u043E\u0434\u0430 \u0432 \u043E\u0431\u0438\u0434\u0443.",
      partnerTip: "\u0412\u0430\u0448\u0435 \u0441\u043F\u043E\u043A\u043E\u0439\u0441\u0442\u0432\u0438\u0435 \u2014 \u0441\u0438\u043B\u044C\u043D\u0430\u044F \u043E\u043F\u043E\u0440\u0430 \u0434\u043B\u044F \u043F\u0430\u0440\u044B. \u041F\u043E\u043C\u043E\u0433\u0430\u0439\u0442\u0435 \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0443 \u0447\u0443\u0432\u0441\u0442\u0432\u043E\u0432\u0430\u0442\u044C \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u044C, \u043D\u0430\u0437\u044B\u0432\u0430\u044F \u0441\u0432\u043E\u0438 \u0447\u0443\u0432\u0441\u0442\u0432\u0430 \u043E\u0442\u043A\u0440\u044B\u0442\u043E.",
      xpEarned: 100
    };
  }
  if (testId === "TEST-S3" || test.slug === "gottman-four-horsemen") {
    let soft = (scores.responsibility || 0) + (scores.respect || 0) + (scores.softness || 0) + (scores.soft_startup || 0) + (scores.repair || 0) + (scores.constructiveness || 0);
    let defensive = (scores.defensiveness || 0) + (scores.criticism || 0) + (scores.contempt || 0);
    let stonewall = (scores.stonewalling || 0) + (scores.avoidance || 0);
    if (rawStr.includes("soft_startup") || rawStr.includes("empathy_validation") || rawStr.includes("debrief_together") || rawStr.includes("repair_embrace") || rawStr.includes("gottman_break")) soft += 4;
    if (rawStr.includes("defensiveness") || rawStr.includes("mirror_snark") || rawStr.includes("bottle_up") || rawStr.includes("criticism")) defensive += 6;
    if (rawStr.includes("stonewall_shield") || rawStr.includes("shut_down") || rawStr.includes("silent_fix")) stonewall += 6;
    if (defensive >= 6 && defensive >= stonewall && defensive >= soft * 0.45) {
      return {
        archetype: "\u0421\u0442\u0438\u043B\u044C \u0437\u0430\u0449\u0438\u0442\u044B \u0438 \u043A\u043E\u043D\u0442\u0440\u0430\u0440\u0433\u0443\u043C\u0435\u043D\u0442\u043E\u0432",
        archetypeEmoji: "\u26A1",
        topTrait: "\u0420\u0435\u0430\u043A\u0446\u0438\u044F \u043D\u0430 \u043A\u0440\u0438\u0442\u0438\u043A\u0443 \u0447\u0435\u0440\u0435\u0437 \u043E\u0431\u043E\u0440\u043E\u043D\u0443",
        insight: "\u0412 \u0441\u043F\u043E\u0440\u0435 \u0432\u0430\u043C \u0445\u043E\u0447\u0435\u0442\u0441\u044F \u043D\u0435\u043C\u0435\u0434\u043B\u0435\u043D\u043D\u043E \u043E\u0431\u044A\u044F\u0441\u043D\u0438\u0442\u044C \u0441\u0432\u043E\u044E \u043F\u0440\u0430\u0432\u043E\u0442\u0443. \u041F\u043E \u0413\u043E\u0442\u0442\u043C\u0430\u043D\u0443 \u0437\u0430\u0449\u0438\u0442\u0430 \u0447\u0430\u0441\u0442\u043E \u043C\u0435\u0448\u0430\u0435\u0442 \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0443 \u043F\u043E\u0447\u0443\u0432\u0441\u0442\u0432\u043E\u0432\u0430\u0442\u044C, \u0447\u0442\u043E \u0435\u0433\u043E \u0431\u043E\u043B\u044C \u0443\u0441\u043B\u044B\u0448\u0430\u043B\u0438.",
        partnerTip: "\u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0430\u043D\u0442\u0438\u0434\u043E\u0442: \u0441\u043D\u0430\u0447\u0430\u043B\u0430 \u043F\u0440\u0438\u0437\u043D\u0430\u0439\u0442\u0435 \u0445\u043E\u0442\u044F \u0431\u044B 10% \u043F\u0440\u0430\u0432\u043E\u0442\u044B \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430, \u0438 \u0442\u043E\u043B\u044C\u043A\u043E \u043F\u043E\u0442\u043E\u043C \u043E\u0437\u0432\u0443\u0447\u0438\u0432\u0430\u0439\u0442\u0435 \u0441\u0432\u043E\u0439 \u0432\u0437\u0433\u043B\u044F\u0434.",
        xpEarned: 100
      };
    }
    if (stonewall >= 6 && stonewall > defensive && stonewall >= soft * 0.45) {
      return {
        archetype: "\u0417\u0430\u043C\u0438\u0440\u0430\u043D\u0438\u0435 \u0438 \u0443\u0445\u043E\u0434 \u0432 \u0442\u0438\u0448\u0438\u043D\u0443",
        archetypeEmoji: "\u{1F30A}",
        topTrait: "\u042D\u043C\u043E\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u0430\u044F \u043F\u0435\u0440\u0435\u0433\u0440\u0443\u0437\u043A\u0430 \u0432 \u0441\u043F\u043E\u0440\u0435",
        insight: "\u041A\u043E\u0433\u0434\u0430 \u0440\u0430\u0437\u0433\u043E\u0432\u043E\u0440 \u043D\u0430\u043A\u0430\u043B\u044F\u0435\u0442\u0441\u044F, \u0432\u0430\u0448\u0430 \u043D\u0435\u0440\u0432\u043D\u0430\u044F \u0441\u0438\u0441\u0442\u0435\u043C\u0430 \u043F\u0435\u0440\u0435\u0433\u0440\u0443\u0436\u0430\u0435\u0442\u0441\u044F \u0438 \u0445\u043E\u0447\u0435\u0442\u0441\u044F \u0437\u0430\u043C\u043E\u043B\u0447\u0430\u0442\u044C \u0438\u043B\u0438 \u0443\u0439\u0442\u0438. \u041F\u0430\u0440\u0442\u043D\u0451\u0440 \u043C\u043E\u0436\u0435\u0442 \u043E\u0448\u0438\u0431\u043E\u0447\u043D\u043E \u0441\u0447\u0438\u0442\u0430\u0442\u044C \u044D\u0442\u043E \u0440\u0430\u0432\u043D\u043E\u0434\u0443\u0448\u0438\u0435\u043C.",
        partnerTip: "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439\u0442\u0435 \u043F\u0440\u0430\u0432\u0438\u043B\u043E 20 \u043C\u0438\u043D\u0443\u0442: \u0441\u043A\u0430\u0436\u0438\u0442\u0435 \xAB\u042F \u043F\u0435\u0440\u0435\u0433\u0440\u0443\u0436\u0435\u043D(\u0430), \u0434\u0430\u0432\u0430\u0439 \u0441\u0434\u0435\u043B\u0430\u0435\u043C \u043F\u0430\u0443\u0437\u0443 20 \u043C\u0438\u043D\u0443\u0442 \u0438 \u0432\u0435\u0440\u043D\u0451\u043C\u0441\u044F \u0441\u043F\u043E\u043A\u043E\u0439\u043D\u043E\xBB.",
        xpEarned: 100
      };
    }
    return {
      archetype: "\u041C\u0430\u0441\u0442\u0435\u0440 \u043C\u044F\u0433\u043A\u043E\u0433\u043E \u0441\u0442\u0430\u0440\u0442\u0430",
      archetypeEmoji: "\u{1F54A}\uFE0F",
      topTrait: "\u041A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0442\u0438\u0432\u043D\u044B\u0439 \u0434\u0438\u0430\u043B\u043E\u0433 \u0438 \u043F\u0440\u0438\u043C\u0438\u0440\u0435\u043D\u0438\u0435",
      insight: "\u0412\u044B \u0443\u043C\u0435\u0435\u0442\u0435 \u0437\u0430\u043C\u0435\u0447\u0430\u0442\u044C \u043D\u0430\u043F\u0440\u044F\u0436\u0435\u043D\u0438\u0435 \u043D\u0430 \u0440\u0430\u043D\u043D\u0435\u043C \u044D\u0442\u0430\u043F\u0435, \u043F\u0435\u0440\u0435\u0432\u043E\u0434\u0438\u0442\u044C \u043F\u0440\u0435\u0442\u0435\u043D\u0437\u0438\u0438 \u0432 \u042F-\u0432\u044B\u0441\u043A\u0430\u0437\u044B\u0432\u0430\u043D\u0438\u044F \u0438 \u0432\u043E\u0432\u0440\u0435\u043C\u044F \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u0430\u0432\u043B\u0438\u0432\u0430\u0442\u044C \u043A\u043E\u043D\u0442\u0430\u043A\u0442.",
      partnerTip: "\u041F\u0440\u043E\u0434\u043E\u043B\u0436\u0430\u0439\u0442\u0435 \u0437\u0430\u043A\u0440\u0435\u043F\u043B\u044F\u0442\u044C \u043F\u0440\u0438\u0432\u044B\u0447\u043A\u0443 \u043A\u043E\u0440\u043E\u0442\u043A\u043E\u0433\u043E \xAB\u0440\u0430\u0437\u0431\u043E\u0440\u0430 \u043F\u043E\u043B\u0451\u0442\u043E\u0432\xBB \u043F\u043E\u0441\u043B\u0435 \u0441\u043F\u043E\u0440\u0430, \u043A\u043E\u0433\u0434\u0430 \u044D\u043C\u043E\u0446\u0438\u0438 \u0443\u0436\u0435 \u0443\u0442\u0438\u0445\u043B\u0438.",
      xpEarned: 100
    };
  }
  if (testId === "TEST-S4" || test.slug === "intimacy-passion") {
    const top = getTopKey(scores, rawStr.includes("spontaneous") ? "passion" : rawStr.includes("emotional") ? "intimacy" : "commitment");
    if (top === "passion" || rawStr.includes("spontaneous") || rawStr.includes("novelty")) {
      return {
        archetype: "\u0418\u0441\u043A\u0440\u0430 \u0438 \u0441\u043F\u043E\u043D\u0442\u0430\u043D\u043D\u043E\u0441\u0442\u044C",
        archetypeEmoji: "\u{1F525}",
        topTrait: "\u041D\u043E\u0432\u0438\u0437\u043D\u0430, \u0444\u043B\u0438\u0440\u0442 \u0438 \u0436\u0438\u0432\u0430\u044F \u0441\u0442\u0440\u0430\u0441\u0442\u044C",
        insight: "\u0414\u043B\u044F \u0432\u0430\u0441 \u0432\u0430\u0436\u043D\u044B \u044D\u0444\u0444\u0435\u043A\u0442 \u043D\u043E\u0432\u0438\u0437\u043D\u044B, \u0441\u043C\u0435\u043D\u0430 \u043E\u0431\u0441\u0442\u0430\u043D\u043E\u0432\u043A\u0438 \u0438 \u0438\u0433\u0440\u0438\u0432\u044B\u0439 \u0444\u043B\u0438\u0440\u0442 \u0432 \u0442\u0435\u0447\u0435\u043D\u0438\u0435 \u0434\u043D\u044F \u2014 \u0431\u044B\u0442\u043E\u0432\u0430\u044F \u043F\u0440\u0435\u0434\u0441\u043A\u0430\u0437\u0443\u0435\u043C\u043E\u0441\u0442\u044C \u0431\u044B\u0441\u0442\u0440\u043E \u0433\u0430\u0441\u0438\u0442 \u0438\u043D\u0442\u0435\u0440\u0435\u0441.",
        partnerTip: "\u0423\u0441\u0442\u0440\u0430\u0438\u0432\u0430\u0439\u0442\u0435 \u043D\u0435\u043E\u0436\u0438\u0434\u0430\u043D\u043D\u044B\u0435 \u0441\u0432\u0438\u0434\u0430\u043D\u0438\u044F \u0432\u043D\u0435 \u0434\u043E\u043C\u0430 \u0438 \u043E\u0441\u0442\u0430\u0432\u043B\u044F\u0439\u0442\u0435 \u043B\u0451\u0433\u043A\u0438\u0435 \u043D\u0430\u043C\u0451\u043A\u0438 \u0432 \u043F\u0435\u0440\u0435\u043F\u0438\u0441\u043A\u0435 \u0435\u0449\u0451 \u0434\u043D\u0451\u043C.",
        xpEarned: 100
      };
    }
    if (top === "commitment" || rawStr.includes("solid_commitment") || rawStr.includes("stability")) {
      return {
        archetype: "\u0413\u043B\u0443\u0431\u043E\u043A\u043E\u0435 \u0434\u043E\u0432\u0435\u0440\u0438\u0435 \u0438 \u043E\u043F\u043E\u0440\u0430",
        archetypeEmoji: "\u{1F90D}",
        topTrait: "\u0411\u043B\u0438\u0437\u043E\u0441\u0442\u044C \u0447\u0435\u0440\u0435\u0437 \u044D\u043C\u043E\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u0443\u044E \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u044C",
        insight: "\u0412\u0430\u0448\u0430 \u0447\u0443\u0432\u0441\u0442\u0432\u0435\u043D\u043D\u043E\u0441\u0442\u044C \u0440\u0430\u0441\u043A\u0440\u044B\u0432\u0430\u0435\u0442\u0441\u044F \u0442\u0430\u043C, \u0433\u0434\u0435 \u0435\u0441\u0442\u044C \u043F\u043E\u043B\u043D\u043E\u0435 \u0434\u043E\u0432\u0435\u0440\u0438\u0435, \u0441\u043F\u043E\u043A\u043E\u0439\u0441\u0442\u0432\u0438\u0435 \u0438 \u043E\u0449\u0443\u0449\u0435\u043D\u0438\u0435 \u043D\u0430\u0434\u0451\u0436\u043D\u043E\u0441\u0442\u0438 \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430.",
        partnerTip: "\u041D\u0430\u0447\u0438\u043D\u0430\u0439\u0442\u0435 \u0441\u0431\u043B\u0438\u0436\u0435\u043D\u0438\u0435 \u0441 \u0434\u0443\u0448\u0435\u0432\u043D\u043E\u0433\u043E \u0440\u0430\u0437\u0433\u043E\u0432\u043E\u0440\u0430 \u0438 \u043D\u0435\u0436\u043D\u044B\u0445 \u043F\u0440\u0438\u043A\u043E\u0441\u043D\u043E\u0432\u0435\u043D\u0438\u0439 \u0431\u0435\u0437 \u0441\u043F\u0435\u0448\u043A\u0438.",
        xpEarned: 100
      };
    }
    return {
      archetype: "\u0422\u0451\u043F\u043B\u0430\u044F \u044D\u043C\u043E\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u0430\u044F \u0431\u043B\u0438\u0437\u043E\u0441\u0442\u044C",
      archetypeEmoji: "\u2764\uFE0F",
      topTrait: "\u0421\u043E\u0435\u0434\u0438\u043D\u0435\u043D\u0438\u0435 \u043D\u0435\u0436\u043D\u043E\u0441\u0442\u0438 \u0438 \u043F\u0440\u0438\u0442\u044F\u0436\u0435\u043D\u0438\u044F",
      insight: "\u0414\u043B\u044F \u0432\u0430\u0441 \u0444\u0438\u0437\u0438\u0447\u0435\u0441\u043A\u043E\u0435 \u043F\u0440\u0438\u0442\u044F\u0436\u0435\u043D\u0438\u0435 \u043D\u0435\u0440\u0430\u0437\u0440\u044B\u0432\u043D\u043E \u0441\u0432\u044F\u0437\u0430\u043D\u043E \u0441 \u044D\u043C\u043E\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u044B\u043C \u043A\u043E\u043D\u0442\u0430\u043A\u0442\u043E\u043C \u0438 \u0432\u043D\u0438\u043C\u0430\u043D\u0438\u0435\u043C \u0432 \u043E\u0431\u044B\u0447\u043D\u044B\u0435 \u0431\u0443\u0434\u043D\u0438.",
      partnerTip: "\u041E\u0431\u0441\u0443\u0436\u0434\u0430\u0439\u0442\u0435 \u0441\u0432\u043E\u0438 \u0436\u0435\u043B\u0430\u043D\u0438\u044F \u0432 \u0441\u043F\u043E\u043A\u043E\u0439\u043D\u043E\u0439 \u043E\u0431\u0441\u0442\u0430\u043D\u043E\u0432\u043A\u0435 \u2014 \u043E\u0442\u043A\u0440\u044B\u0442\u043E\u0441\u0442\u044C \u0443\u0441\u0438\u043B\u0438\u0432\u0430\u0435\u0442 \u0432\u0437\u0430\u0438\u043C\u043D\u043E\u0435 \u043F\u0440\u0438\u0442\u044F\u0436\u0435\u043D\u0438\u0435.",
      xpEarned: 100
    };
  }
  if (testId === "TEST-C1" || test.slug === "ideal-day") {
    const isCozy = rawStr.includes("home") || rawStr.includes("cozy") || rawStr.includes("wellness") || rawStr.includes("relax");
    const isActive = rawStr.includes("sport") || rawStr.includes("nature") || rawStr.includes("culture") || rawStr.includes("friends");
    if (isCozy && !isActive) {
      return {
        archetype: "\u0425\u0440\u0430\u043D\u0438\u0442\u0435\u043B\u044C \u0434\u043E\u043C\u0430\u0448\u043D\u0435\u0433\u043E \u0443\u044E\u0442\u0430",
        archetypeEmoji: "\u2615",
        topTrait: "\u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435 \u0432 \u0441\u043F\u043E\u043A\u043E\u0439\u043D\u043E\u0439 \u0430\u0442\u043C\u043E\u0441\u0444\u0435\u0440\u0435",
        insight: "\u0418\u0434\u0435\u0430\u043B\u044C\u043D\u044B\u0439 \u0432\u044B\u0445\u043E\u0434\u043D\u043E\u0439 \u0434\u043B\u044F \u0432\u0430\u0441 \u2014 \u043D\u0435\u0441\u043F\u0435\u0448\u043D\u043E\u0435 \u0443\u0442\u0440\u043E, \u0432\u043A\u0443\u0441\u043D\u0430\u044F \u0435\u0434\u0430, \u043A\u0438\u043D\u043E \u0438\u043B\u0438 \u043F\u0440\u043E\u0433\u0443\u043B\u043A\u0430 \u0431\u0435\u0437 \u043F\u043B\u043E\u0442\u043D\u043E\u0433\u043E \u0433\u0440\u0430\u0444\u0438\u043A\u0430.",
        partnerTip: "\u0415\u0441\u043B\u0438 \u043F\u0430\u0440\u0442\u043D\u0451\u0440 \u043B\u044E\u0431\u0438\u0442 \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u044C, \u0447\u0435\u0440\u0435\u0434\u0443\u0439\u0442\u0435 \u0444\u043E\u0440\u043C\u0430\u0442: \u043E\u0434\u0438\u043D \u0432\u044B\u0445\u043E\u0434\u043D\u043E\u0439 \u043D\u0430 \u0432\u044B\u0435\u0437\u0434\u0435, \u0432\u0442\u043E\u0440\u043E\u0439 \u2014 \u0434\u043E\u043C\u0430 \u0432\u0434\u0432\u043E\u0451\u043C.",
        xpEarned: 100
      };
    }
    if (isActive && !isCozy) {
      return {
        archetype: "\u0418\u0441\u043A\u0430\u0442\u0435\u043B\u044C \u043D\u043E\u0432\u044B\u0445 \u0432\u043F\u0435\u0447\u0430\u0442\u043B\u0435\u043D\u0438\u0439",
        archetypeEmoji: "\u{1F9ED}",
        topTrait: "\u0421\u0431\u043B\u0438\u0436\u0435\u043D\u0438\u0435 \u0447\u0435\u0440\u0435\u0437 \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u043D\u044B\u0435 \u0441\u043E\u0431\u044B\u0442\u0438\u044F",
        insight: "\u041D\u043E\u0432\u044B\u0435 \u043C\u0435\u0441\u0442\u0430, \u043F\u043E\u0435\u0437\u0434\u043A\u0438 \u0438 \u0436\u0438\u0432\u044B\u0435 \u044D\u043C\u043E\u0446\u0438\u0438 \u0437\u0430\u0440\u044F\u0436\u0430\u044E\u0442 \u0432\u0430\u0441 \u0438 \u0441\u043E\u0437\u0434\u0430\u044E\u0442 \u0441\u0430\u043C\u044B\u0435 \u044F\u0440\u043A\u0438\u0435 \u043E\u0431\u0449\u0438\u0435 \u0432\u043E\u0441\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u044F.",
        partnerTip: "\u041F\u043B\u0430\u043D\u0438\u0440\u0443\u0439\u0442\u0435 \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u043D\u044B\u0435 \u0432\u044B\u043B\u0430\u0437\u043A\u0438 \u0437\u0430\u0440\u0430\u043D\u0435\u0435, \u043E\u0441\u0442\u0430\u0432\u043B\u044F\u044F \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0443 \u0432\u0440\u0435\u043C\u044F \u043D\u0430 \u0441\u043F\u043E\u043A\u043E\u0439\u043D\u044B\u0439 \u043E\u0442\u0434\u044B\u0445 \u043F\u043E\u0441\u043B\u0435 \u043D\u0438\u0445.",
        xpEarned: 100
      };
    }
    return {
      archetype: "\u0413\u0438\u0431\u043A\u0438\u0439 \u0431\u0430\u043B\u0430\u043D\u0441 \u0440\u0438\u0442\u043C\u043E\u0432",
      archetypeEmoji: "\u2696\uFE0F",
      topTrait: "\u0413\u0430\u0440\u043C\u043E\u043D\u0438\u044F \u043C\u0435\u0436\u0434\u0443 \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u044C\u044E \u0438 \u043E\u0442\u0434\u044B\u0445\u043E\u043C",
      insight: "\u0412\u0430\u043C \u043E\u0434\u0438\u043D\u0430\u043A\u043E\u0432\u043E \u0445\u043E\u0440\u043E\u0448\u043E \u0438 \u0432 \u043D\u043E\u0432\u043E\u043C \u0440\u0435\u0441\u0442\u043E\u0440\u0430\u043D\u0435, \u0438 \u0432 \u0442\u0438\u0445\u043E\u043C \u0432\u0435\u0447\u0435\u0440\u0435 \u0434\u043E\u043C\u0430 \u2014 \u0433\u043B\u0430\u0432\u043D\u043E\u0435, \u0447\u0442\u043E\u0431\u044B \u044D\u0442\u043E \u0431\u044B\u043B\u043E \u043E\u0441\u043E\u0437\u043D\u0430\u043D\u043D\u043E\u0435 \u0432\u0440\u0435\u043C\u044F \u0432\u0434\u0432\u043E\u0451\u043C.",
      partnerTip: "\u0414\u043E\u0433\u043E\u0432\u0430\u0440\u0438\u0432\u0430\u0439\u0442\u0435\u0441\u044C \u0432 \u043F\u044F\u0442\u043D\u0438\u0446\u0443 \u0432\u0435\u0447\u0435\u0440\u043E\u043C, \u043A\u0430\u043A\u043E\u0433\u043E \u0444\u043E\u0440\u043C\u0430\u0442\u0430 \u2014 \u0442\u0438\u0445\u043E\u0433\u043E \u0438\u043B\u0438 \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0433\u043E \u2014 \u0445\u043E\u0447\u0435\u0442\u0441\u044F \u043D\u0430 \u044D\u0442\u0438\u0445 \u0432\u044B\u0445\u043E\u0434\u043D\u044B\u0445.",
      xpEarned: 100
    };
  }
  if (testId === "TEST-D1" || test.slug === "family-scenarios") {
    const isCommon = rawStr.includes("common") || rawStr.includes("shared") || rawStr.includes("traditions");
    const isSplit = rawStr.includes("split") || rawStr.includes("separate") || rawStr.includes("autonomy");
    if (isSplit && !isCommon) {
      return {
        archetype: "\u041F\u0430\u0440\u0442\u043D\u0451\u0440\u0441\u0442\u0432\u043E \u0438 \u043B\u0438\u0447\u043D\u0430\u044F \u0430\u0432\u0442\u043E\u043D\u043E\u043C\u0438\u044F",
        archetypeEmoji: "\u{1F3DB}\uFE0F",
        topTrait: "\u0427\u0451\u0442\u043A\u0438\u0435 \u0433\u0440\u0430\u043D\u0438\u0446\u044B \u0432 \u0431\u044E\u0434\u0436\u0435\u0442\u0435 \u0438 \u0431\u044B\u0442\u0443",
        insight: "\u0412\u0430\u043C \u0432\u0430\u0436\u043D\u043E, \u0447\u0442\u043E\u0431\u044B \u0443 \u043A\u0430\u0436\u0434\u043E\u0433\u043E \u043E\u0441\u0442\u0430\u0432\u0430\u043B\u0430\u0441\u044C \u0444\u0438\u043D\u0430\u043D\u0441\u043E\u0432\u0430\u044F \u0438 \u043B\u0438\u0447\u043D\u0430\u044F \u0441\u0432\u043E\u0431\u043E\u0434\u0430 \u043F\u0440\u0438 \u043F\u043E\u043D\u044F\u0442\u043D\u044B\u0445 \u0434\u043E\u0433\u043E\u0432\u043E\u0440\u0451\u043D\u043D\u043E\u0441\u0442\u044F\u0445 \u043E\u0431 \u043E\u0431\u0449\u0438\u0445 \u0440\u0430\u0441\u0445\u043E\u0434\u0430\u0445.",
        partnerTip: "\u0417\u0430\u0444\u0438\u043A\u0441\u0438\u0440\u0443\u0439\u0442\u0435 \u043F\u0440\u043E\u0437\u0440\u0430\u0447\u043D\u043E\u0435 \u043F\u0440\u0430\u0432\u0438\u043B\u043E \xAB\u043E\u0431\u0449\u0435\u0433\u043E \u043A\u043E\u0442\u043B\u0430\xBB \u043D\u0430 \u0431\u0430\u0437\u043E\u0432\u044B\u0435 \u0442\u0440\u0430\u0442\u044B \u0438 \u043B\u0438\u0447\u043D\u043E\u0433\u043E \u0431\u044E\u0434\u0436\u0435\u0442\u0430 \u0431\u0435\u0437 \u043E\u0442\u0447\u0451\u0442\u043D\u043E\u0441\u0442\u0438.",
        xpEarned: 100
      };
    }
    return {
      archetype: "\u041E\u0431\u0449\u0438\u0439 \u0434\u043E\u043C \u0438 \u0441\u0435\u043C\u0435\u0439\u043D\u044B\u0435 \u0442\u0440\u0430\u0434\u0438\u0446\u0438\u0438",
      archetypeEmoji: "\u{1F3E1}",
      topTrait: "\u0415\u0434\u0438\u043D\u0430\u044F \u043A\u043E\u043C\u0430\u043D\u0434\u0430 \u0432 \u0431\u044B\u0442\u0443 \u0438 \u043F\u043B\u0430\u043D\u0430\u0445",
      insight: "\u041E\u0431\u0449\u0438\u0435 \u0446\u0435\u043B\u0438, \u0441\u0435\u043C\u0435\u0439\u043D\u044B\u0435 \u0440\u0438\u0442\u0443\u0430\u043B\u044B \u0438 \u043E\u0449\u0443\u0449\u0435\u043D\u0438\u0435 \xAB\u043C\u044B \u0432 \u043E\u0434\u043D\u043E\u0439 \u043B\u043E\u0434\u043A\u0435\xBB \u0441\u043E\u0437\u0434\u0430\u044E\u0442 \u0434\u043B\u044F \u0432\u0430\u0441 \u043F\u0440\u043E\u0447\u043D\u044B\u0439 \u0444\u0443\u043D\u0434\u0430\u043C\u0435\u043D\u0442.",
      partnerTip: "\u041F\u0440\u043E\u0432\u043E\u0434\u0438\u0442\u0435 \u043A\u043E\u0440\u043E\u0442\u043A\u0443\u044E \u0441\u0432\u0435\u0440\u043A\u0443 \u043F\u043B\u0430\u043D\u043E\u0432 \u0438 \u0431\u044B\u0442\u043E\u0432\u044B\u0445 \u0437\u0430\u0434\u0430\u0447 \u0440\u0430\u0437 \u0432 \u043D\u0435\u0434\u0435\u043B\u044E, \u0447\u0442\u043E\u0431\u044B \u043D\u0435 \u043A\u043E\u043F\u0438\u043B\u0430\u0441\u044C \u0441\u043A\u0440\u044B\u0442\u0430\u044F \u0443\u0441\u0442\u0430\u043B\u043E\u0441\u0442\u044C.",
      xpEarned: 100
    };
  }
  if (testId === "TEST-D2" || test.slug === "conflict-resolution") {
    if (rawStr.includes("competing")) {
      return {
        archetype: "\u041F\u0440\u044F\u043C\u043E\u0442\u0430 \u0438 \u043D\u0430\u0441\u0442\u043E\u0439\u0447\u0438\u0432\u043E\u0441\u0442\u044C",
        archetypeEmoji: "\u{1F3AF}",
        topTrait: "\u0427\u0451\u0442\u043A\u043E\u0435 \u043E\u0442\u0441\u0442\u0430\u0438\u0432\u0430\u043D\u0438\u0435 \u043F\u043E\u0437\u0438\u0446\u0438\u0438",
        insight: "\u0412\u044B \u043D\u0435 \u0431\u043E\u0438\u0442\u0435\u0441\u044C \u043E\u0441\u0442\u0440\u044B\u0445 \u0442\u0435\u043C \u0438 \u0433\u043E\u0442\u043E\u0432\u044B \u0431\u044B\u0441\u0442\u0440\u043E \u043F\u0440\u0438\u043D\u0438\u043C\u0430\u0442\u044C \u0440\u0435\u0448\u0435\u043D\u0438\u044F, \u043D\u043E \u0432 \u043F\u0430\u0440\u0435 \u0432\u0430\u0436\u043D\u043E \u043E\u0441\u0442\u0430\u0432\u043B\u044F\u0442\u044C \u043C\u0435\u0441\u0442\u043E \u0438 \u0434\u043B\u044F \u0432\u0437\u0433\u043B\u044F\u0434\u0430 \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430.",
        partnerTip: "\u0417\u0430\u043A\u0430\u043D\u0447\u0438\u0432\u0430\u0439\u0442\u0435 \u0441\u0432\u043E\u0439 \u0430\u0440\u0433\u0443\u043C\u0435\u043D\u0442 \u0432\u043E\u043F\u0440\u043E\u0441\u043E\u043C: \xAB\u0410 \u043A\u0430\u043A \u044D\u0442\u0430 \u0441\u0438\u0442\u0443\u0430\u0446\u0438\u044F \u043E\u0449\u0443\u0449\u0430\u0435\u0442\u0441\u044F \u0441 \u0442\u0432\u043E\u0435\u0439 \u0441\u0442\u043E\u0440\u043E\u043D\u044B?\xBB",
        xpEarned: 100
      };
    }
    if (rawStr.includes("avoiding") || rawStr.includes("accommodating")) {
      return {
        archetype: "\u0421\u0433\u043B\u0430\u0436\u0438\u0432\u0430\u043D\u0438\u0435 \u0443\u0433\u043B\u043E\u0432",
        archetypeEmoji: "\u{1F343}",
        topTrait: "\u0421\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u0435 \u043C\u0438\u0440\u0430 \u0446\u0435\u043D\u043E\u0439 \u0441\u0432\u043E\u0438\u0445 \u0436\u0435\u043B\u0430\u043D\u0438\u0439",
        insight: "\u0412\u0430\u043C \u043F\u0440\u043E\u0449\u0435 \u0443\u0441\u0442\u0443\u043F\u0438\u0442\u044C \u0438\u043B\u0438 \u043F\u0435\u0440\u0435\u0432\u0435\u0441\u0442\u0438 \u0442\u0435\u043C\u0443, \u0447\u0435\u043C \u0441\u043F\u043E\u0440\u0438\u0442\u044C. \u0420\u0438\u0441\u043A \u2014 \u043D\u0430\u043A\u043E\u043F\u0438\u0442\u044C \u0432\u043D\u0443\u0442\u0440\u0435\u043D\u043D\u044E\u044E \u0443\u0441\u0442\u0430\u043B\u043E\u0441\u0442\u044C \u043E\u0442 \u043D\u0435\u0432\u044B\u0441\u043A\u0430\u0437\u0430\u043D\u043D\u044B\u0445 \u043F\u0440\u043E\u0441\u044C\u0431.",
        partnerTip: "\u041F\u0440\u0430\u043A\u0442\u0438\u043A\u0443\u0439\u0442\u0435 \u043C\u0430\u043B\u0435\u043D\u044C\u043A\u0438\u0435 \u0447\u0435\u0441\u0442\u043D\u044B\u0435 \u043F\u0440\u043E\u0441\u044C\u0431\u044B \u043A\u0430\u0436\u0434\u044B\u0439 \u0434\u0435\u043D\u044C, \u0447\u0442\u043E\u0431\u044B \u0432\u0430\u0448\u0438 \u043F\u043E\u0442\u0440\u0435\u0431\u043D\u043E\u0441\u0442\u0438 \u043D\u0435 \u043E\u0441\u0442\u0430\u0432\u0430\u043B\u0438\u0441\u044C \u0432 \u0442\u0435\u043D\u0438.",
        xpEarned: 100
      };
    }
    return {
      archetype: "\u0421\u043E\u0442\u0440\u0443\u0434\u043D\u0438\u0447\u0435\u0441\u0442\u0432\u043E \u0438 \u043F\u043E\u0438\u0441\u043A win-win",
      archetypeEmoji: "\u{1F91D}",
      topTrait: "\u0420\u0435\u0448\u0435\u043D\u0438\u0435 \u0437\u0430\u0434\u0430\u0447 \u0432\u043C\u0435\u0441\u0442\u0435 \u043F\u0440\u043E\u0442\u0438\u0432 \u043F\u0440\u043E\u0431\u043B\u0435\u043C\u044B",
      insight: "\u0412\u044B \u0438\u0449\u0435\u0442\u0435 \u0432\u0430\u0440\u0438\u0430\u043D\u0442, \u043A\u043E\u0442\u043E\u0440\u044B\u0439 \u0443\u0432\u0430\u0436\u0430\u0435\u0442 \u0438\u043D\u0442\u0435\u0440\u0435\u0441\u044B \u043E\u0431\u043E\u0438\u0445, \u0430 \u043D\u0435 \u043F\u0440\u043E\u0441\u0442\u043E \u0434\u0435\u043B\u0438\u0442 \u0443\u0441\u0442\u0443\u043F\u043A\u0438 \u043F\u043E\u043F\u043E\u043B\u0430\u043C.",
      partnerTip: "\u0424\u043E\u0440\u043C\u0443\u043B\u0438\u0440\u0443\u0439\u0442\u0435 \u0440\u0430\u0437\u043D\u043E\u0433\u043B\u0430\u0441\u0438\u044F \u043A\u0430\u043A \u043E\u0431\u0449\u0443\u044E \u0437\u0430\u0434\u0430\u0447\u0443: \xAB\u041C\u044B \u0432\u0434\u0432\u043E\u0451\u043C \u043F\u0440\u043E\u0442\u0438\u0432 \u043F\u0440\u043E\u0431\u043B\u0435\u043C\u044B, \u0430 \u043D\u0435 \u0434\u0440\u0443\u0433 \u043F\u0440\u043E\u0442\u0438\u0432 \u0434\u0440\u0443\u0433\u0430\xBB.",
      xpEarned: 100
    };
  }
  const topScoreKey = getTopKey(scores, "balance");
  const isIntrovert = rawStr.includes("quiet") || rawStr.includes("solo") || rawStr.includes("calm") || rawStr.includes("introvert");
  if (isIntrovert) {
    return {
      archetype: "\u0413\u043B\u0443\u0431\u043E\u043A\u0438\u0439 \u0438 \u0441\u043F\u043E\u043A\u043E\u0439\u043D\u044B\u0439 \u0440\u0438\u0442\u043C",
      archetypeEmoji: "\u{1F319}",
      topTrait: "\u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435 \u0432 \u0442\u0438\u0448\u0438\u043D\u0435 \u0438 \u043A\u0430\u0447\u0435\u0441\u0442\u0432\u0435 \u043A\u043E\u043D\u0442\u0430\u043A\u0442\u0430",
      insight: "\u041F\u043E\u0441\u043B\u0435 \u043D\u0430\u0441\u044B\u0449\u0435\u043D\u043D\u043E\u0433\u043E \u0434\u043D\u044F \u0432\u0430\u043C \u0432\u0430\u0436\u043D\u0435\u0435 \u0442\u0438\u0445\u0438\u0439 \u0440\u0430\u0437\u0433\u043E\u0432\u043E\u0440 \u0441 \u0431\u043B\u0438\u0437\u043A\u0438\u043C \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u043E\u043C, \u0447\u0435\u043C \u0448\u0443\u043C\u043D\u0430\u044F \u043A\u043E\u043C\u043F\u0430\u043D\u0438\u044F.",
      partnerTip: "\u0411\u0435\u0440\u0435\u0433\u0438\u0442\u0435 \u0441\u0432\u043E\u044E \u0441\u043E\u0446\u0438\u0430\u043B\u044C\u043D\u0443\u044E \u0431\u0430\u0442\u0430\u0440\u0435\u0439\u043A\u0443 \u0438 \u0437\u0430\u0440\u0430\u043D\u0435\u0435 \u043F\u0440\u0435\u0434\u0443\u043F\u0440\u0435\u0436\u0434\u0430\u0439\u0442\u0435 \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430, \u043A\u043E\u0433\u0434\u0430 \u043D\u0443\u0436\u0435\u043D \u0442\u0438\u0445\u0438\u0439 \u0432\u0435\u0447\u0435\u0440.",
      xpEarned: 100
    };
  }
  return {
    archetype: "\u041E\u0442\u043A\u0440\u044B\u0442\u044B\u0439 \u0438 \u0436\u0438\u0432\u043E\u0439 \u0442\u0435\u043C\u043F\u0435\u0440\u0430\u043C\u0435\u043D\u0442",
    archetypeEmoji: "\u2600\uFE0F",
    topTrait: `\u0412\u0435\u0434\u0443\u0449\u0438\u0439 \u0444\u043E\u043A\u0443\u0441: ${topScoreKey === "balance" ? "\u0433\u0430\u0440\u043C\u043E\u043D\u0438\u0447\u043D\u044B\u0439 \u0440\u0438\u0442\u043C" : topScoreKey}`,
    insight: "\u0412\u0430\u0448\u0438 \u043E\u0442\u0432\u0435\u0442\u044B \u043F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u044E\u0442 \u0436\u0438\u0432\u043E\u0439 \u0438\u043D\u0442\u0435\u0440\u0435\u0441 \u043A \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u043D\u043E\u043C\u0443 \u0440\u0430\u0437\u0432\u0438\u0442\u0438\u044E \u0438 \u043E\u0442\u043A\u0440\u044B\u0442\u043E\u0441\u0442\u044C \u043A \u0434\u0438\u0430\u043B\u043E\u0433\u0443 \u0441 \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u043E\u043C.",
    partnerTip: "\u041E\u0431\u0441\u0443\u0434\u0438\u0442\u0435 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u044B \u044D\u0442\u043E\u0433\u043E \u0442\u0435\u0441\u0442\u0430 \u0437\u0430 \u0447\u0430\u0448\u043A\u043E\u0439 \u0447\u0430\u044F \u2014 \u0441\u0432\u0435\u0440\u043A\u0430 \u043E\u0436\u0438\u0434\u0430\u043D\u0438\u0439 \u0441\u0431\u043B\u0438\u0436\u0430\u0435\u0442 \u0441\u0438\u043B\u044C\u043D\u0435\u0435 \u043B\u044E\u0431\u044B\u0445 \u0434\u043E\u0433\u0430\u0434\u043E\u043A.",
    xpEarned: 100
  };
}
function formatTradeOffSummary(q, alloc) {
  const entries = Object.entries(alloc || {}).map(([k, v]) => [k, Number(v) || 0]).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) return "\u041D\u0435 \u0440\u0430\u0441\u043F\u0440\u0435\u0434\u0435\u043B\u0435\u043D\u043E";
  const topItems = entries.slice(0, 2).map(([k, v]) => {
    const item = q.tradeOffItems?.find((it) => it.id === k);
    const shortLabel = item?.label ? item.label.split(" ")[0] : k;
    return `${shortLabel} (${v})`;
  });
  return topItems.join(", ");
}
function computeTradeOffSimilarity(a, b) {
  const keys = Array.from(/* @__PURE__ */ new Set([...Object.keys(a || {}), ...Object.keys(b || {})]));
  if (keys.length === 0) return 0.5;
  let diffSum = 0;
  let totalSum = 0;
  for (const k of keys) {
    const va = Number(a?.[k]) || 0;
    const vb = Number(b?.[k]) || 0;
    diffSum += Math.abs(va - vb);
    totalSum += va + vb;
  }
  if (totalSum === 0) return 0.5;
  return Math.max(0, 1 - diffSum / totalSum);
}
function computePairTestComparison(test, p1Answers, p2Answers, p1Name, p2Name) {
  const questions = test.questions || [];
  let exactMatchesCount = 0;
  let similarityAccum = 0;
  let answeredBothCount = 0;
  const questionComparisons = questions.map((q) => {
    const a1 = p1Answers?.[q.id];
    const a2 = p2Answers?.[q.id];
    let p1Label = "\u041D\u0435\u0442 \u043E\u0442\u0432\u0435\u0442\u0430";
    let p2Label = "\u041D\u0435\u0442 \u043E\u0442\u0432\u0435\u0442\u0430";
    let isExactMatch = false;
    let qSimilarity = 0;
    if (q.type === "trade_off" && typeof a1 === "object" && typeof a2 === "object" && a1 && a2) {
      answeredBothCount++;
      p1Label = formatTradeOffSummary(q, a1);
      p2Label = formatTradeOffSummary(q, a2);
      qSimilarity = computeTradeOffSimilarity(a1, a2);
      isExactMatch = qSimilarity >= 0.7;
      if (isExactMatch) exactMatchesCount++;
      similarityAccum += qSimilarity;
    } else {
      const opt1 = q.options?.find((o) => String(o.value) === String(a1));
      const opt2 = q.options?.find((o) => String(o.value) === String(a2));
      p1Label = opt1 ? opt1.label : a1 !== void 0 ? String(a1) : "\u041D\u0435\u0442 \u043E\u0442\u0432\u0435\u0442\u0430";
      p2Label = opt2 ? opt2.label : a2 !== void 0 ? String(a2) : "\u041D\u0435\u0442 \u043E\u0442\u0432\u0435\u0442\u0430";
      if (a1 !== void 0 && a2 !== void 0) {
        answeredBothCount++;
        isExactMatch = String(a1) === String(a2);
        if (isExactMatch) {
          exactMatchesCount++;
          qSimilarity = 1;
        } else {
          qSimilarity = opt1?.scaleId && opt1.scaleId === opt2?.scaleId ? 0.45 : 0.15;
        }
        similarityAccum += qSimilarity;
      }
    }
    const harmonyTip = isExactMatch ? `\u0412\u044B \u043E\u0431\u0430 \u0441\u043C\u043E\u0442\u0440\u0438\u0442\u0435 \u043D\u0430 \u044D\u0442\u043E \u043E\u0434\u0438\u043D\u0430\u043A\u043E\u0432\u043E \u2014 \u0441\u0438\u043B\u044C\u043D\u0430\u044F \u0442\u043E\u0447\u043A\u0430 \u043E\u043F\u043E\u0440\u044B \u0434\u043B\u044F ${p1Name} \u0438 ${p2Name}.` : `\u041E\u0431\u0441\u0443\u0434\u0438\u0442\u0435 \u0437\u0430 2 \u043C\u0438\u043D\u0443\u0442\u044B: \u043F\u043E\u0447\u0435\u043C\u0443 \u0434\u043B\u044F ${p1Name} \u0432\u0430\u0436\u043D\u043E \xAB${p1Label.slice(0, 35)}\xBB, \u0430 \u0434\u043B\u044F ${p2Name} \u2014 \xAB${p2Label.slice(0, 35)}\xBB?`;
    return {
      questionId: q.id,
      questionText: q.text,
      p1Label,
      p2Label,
      isExactMatch,
      harmonyTip
    };
  });
  const total = questions.length || 1;
  const effectiveDenom = answeredBothCount || total;
  const synergyScore = Math.min(100, Math.max(0, Math.round(similarityAccum / effectiveDenom * 100)));
  let coupleBadge = "\u0420\u0430\u0437\u043D\u044B\u0435, \u043D\u043E \u0438\u043D\u0442\u0435\u0440\u0435\u0441\u043D\u044B\u0435";
  let coupleBadgeEmoji = "\u{1F9ED}";
  let synergySummary = `\u0423 \u0432\u0430\u0441 ${exactMatchesCount} \u0438\u0437 ${total} \u0442\u043E\u0447\u043D\u044B\u0445 \u0441\u043E\u0432\u043F\u0430\u0434\u0435\u043D\u0438\u0439 \u2014 \u0440\u0430\u0437\u043B\u0438\u0447\u0438\u044F \u043F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u044E\u0442, \u0433\u0434\u0435 \u0432\u0430\u0436\u043D\u043E \u0434\u043E\u0433\u043E\u0432\u043E\u0440\u0438\u0442\u044C\u0441\u044F \u0437\u0430\u0440\u0430\u043D\u0435\u0435.`;
  let differencesInsight = `\u0420\u0430\u0437\u043D\u044B\u0435 \u043E\u0442\u0432\u0435\u0442\u044B \u2014 \u043D\u0435 \u043F\u0440\u043E\u0431\u043B\u0435\u043C\u0430, \u0430 \u043A\u0430\u0440\u0442\u0430 \u0442\u043E\u0433\u043E, \u043A\u0430\u043A ${p1Name} \u0438 ${p2Name} \u043C\u043E\u0433\u0443\u0442 \u043B\u0443\u0447\u0448\u0435 \u043F\u043E\u043D\u0438\u043C\u0430\u0442\u044C \u0434\u0440\u0443\u0433 \u0434\u0440\u0443\u0433\u0430.`;
  if (synergyScore >= 80) {
    coupleBadge = "\u041D\u0430 \u043E\u0434\u043D\u043E\u0439 \u0432\u043E\u043B\u043D\u0435";
    coupleBadgeEmoji = "\u2728";
    synergySummary = `\u0412\u044B\u0441\u043E\u043A\u043E\u0435 \u0441\u043E\u0432\u043F\u0430\u0434\u0435\u043D\u0438\u0435 (${synergyScore}%): \u0432\u044B \u0438\u043D\u0442\u0443\u0438\u0442\u0438\u0432\u043D\u043E \u0447\u0443\u0432\u0441\u0442\u0432\u0443\u0435\u0442\u0435 \u0438 \u043F\u043E\u043D\u0438\u043C\u0430\u0435\u0442\u0435 \u0434\u0440\u0443\u0433 \u0434\u0440\u0443\u0433\u0430 \u0432 \u044D\u0442\u043E\u0439 \u0441\u0444\u0435\u0440\u0435.`;
    differencesInsight = exactMatchesCount === total ? "\u041F\u043E\u043B\u043D\u043E\u0435 \u0441\u043E\u0432\u043F\u0430\u0434\u0435\u043D\u0438\u0435 \u043F\u043E \u0432\u0441\u0435\u043C \u0432\u043E\u043F\u0440\u043E\u0441\u0430\u043C \u2014 \u043E\u0442\u043B\u0438\u0447\u043D\u0430\u044F \u043E\u043F\u043E\u0440\u0430 \u0434\u043B\u044F \u043F\u0430\u0440\u044B." : "\u041D\u0435\u0431\u043E\u043B\u044C\u0448\u0438\u0435 \u0440\u0430\u0437\u043B\u0438\u0447\u0438\u044F \u0434\u0435\u043B\u0430\u044E\u0442 \u0432\u0430\u0448\u0443 \u0434\u0438\u043D\u0430\u043C\u0438\u043A\u0443 \u0436\u0438\u0432\u043E\u0439 \u0438 \u0434\u043E\u043F\u043E\u043B\u043D\u044F\u044E\u0442 \u0434\u0440\u0443\u0433 \u0434\u0440\u0443\u0433\u0430.";
  } else if (synergyScore >= 55) {
    coupleBadge = "\u0425\u043E\u0440\u043E\u0448\u0438\u0439 \u0431\u0430\u043B\u0430\u043D\u0441";
    coupleBadgeEmoji = "\u{1F91D}";
    synergySummary = `\u0421\u043E\u0432\u043F\u0430\u0434\u0435\u043D\u0438\u0435 ${synergyScore}%: \u0443 \u0432\u0430\u0441 \u043F\u0440\u043E\u0447\u043D\u0430\u044F \u043E\u0431\u0449\u0430\u044F \u0431\u0430\u0437\u0430 \u0438 \u043D\u0435\u0441\u043A\u043E\u043B\u044C\u043A\u043E \u0438\u043D\u0442\u0435\u0440\u0435\u0441\u043D\u044B\u0445 \u043E\u0442\u043B\u0438\u0447\u0438\u0439 \u0434\u043B\u044F \u043E\u0431\u0441\u0443\u0436\u0434\u0435\u043D\u0438\u044F.`;
    differencesInsight = "\u041F\u043E\u0441\u043C\u043E\u0442\u0440\u0438\u0442\u0435 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438 \u0441 \u0440\u0430\u0437\u043D\u044B\u043C\u0438 \u043E\u0442\u0432\u0435\u0442\u0430\u043C\u0438 \u043D\u0438\u0436\u0435 \u2014 \u043E\u0434\u0438\u043D \u043A\u043E\u0440\u043E\u0442\u043A\u0438\u0439 \u0440\u0430\u0437\u0433\u043E\u0432\u043E\u0440 \u0441\u043D\u0438\u043C\u0435\u0442 \u043B\u0438\u0448\u043D\u0438\u0435 \u0434\u043E\u0433\u0430\u0434\u043A\u0438.";
  }
  return {
    synergyScore,
    coupleBadge,
    coupleBadgeEmoji,
    synergySummary,
    matchesCount: exactMatchesCount,
    totalQuestions: total,
    differencesInsight,
    questionComparisons
  };
}

// src/utils/psychologyEngine.ts
function clampScore(value, min = 30, max = 98) {
  return Math.max(min, Math.min(max, Math.round(value)));
}
function scorePartnerDimension(key, test, answers) {
  if (!test || !answers || Object.keys(answers).length === 0) return null;
  const scores = aggregateCategoryScores(test, answers);
  const values = Object.values(scores);
  const total = values.reduce((acc, v) => acc + Math.max(0, v), 0);
  if (total <= 0) return 75;
  if (key === "attachment") {
    const secure = (scores.security || 0) + (scores.secure || 0);
    const insecure = (scores.anxiety || 0) + (scores.anxious || 0) + (scores.avoidance || 0) + (scores.avoidant || 0) + (scores.fearful || 0);
    const ratio = secure / Math.max(1, secure + insecure);
    return clampScore(40 + ratio * 56);
  }
  if (key === "conflicts") {
    const constructive = (scores.responsibility || 0) + (scores.respect || 0) + (scores.softness || 0) + (scores.antidote || 0) + (scores.repair || 0) + (scores.dialogue || 0) + (scores.empathy || 0) + (scores.soft_start || 0) + (scores.constructive || 0);
    const destructive = (scores.criticism || 0) + (scores.contempt || 0) + (scores.defensiveness || 0) + (scores.stonewalling || 0) + (scores.avoidance || 0) + (scores.escalation || 0);
    const denom = constructive + destructive;
    const ratio = denom > 0 ? constructive / denom : 0.65;
    return clampScore(34 + ratio * 62);
  }
  if (key === "intimacy") {
    const intimacy = scores.intimacy || 0;
    const passion = scores.passion || 0;
    const commitment = scores.commitment || 0;
    const triTotal = intimacy + passion + commitment;
    if (triTotal > 0) {
      const minPillar = Math.min(intimacy, passion, commitment);
      const maxPillar = Math.max(intimacy, passion, commitment);
      const balance = maxPillar > 0 ? minPillar / maxPillar : 0.7;
      return clampScore(54 + balance * 40);
    }
    return 78;
  }
  const sorted = [...values].sort((a, b) => b - a);
  const topShare = (sorted[0] || 0) / total;
  return clampScore(70 + Math.min(24, topShare * 42));
}
function buildPartnerProfileSummary(doneFlag, tests, slot) {
  const getAnswers = (t) => slot === "partner1" ? t?.partner1Answers : t?.partner2Answers;
  const attAnswers = getAnswers(tests.attachment);
  const loveAnswers = getAnswers(tests.loveLang);
  const confAnswers = getAnswers(tests.conflicts);
  const attInsight = doneFlag.attachment && tests.attachment && attAnswers && Object.keys(attAnswers).length > 0 ? computePersonalTestInsight(tests.attachment, attAnswers) : null;
  const loveInsight = doneFlag.loveLang && tests.loveLang && loveAnswers && Object.keys(loveAnswers).length > 0 ? computePersonalTestInsight(tests.loveLang, loveAnswers) : null;
  const confInsight = doneFlag.conflicts && tests.conflicts && confAnswers && Object.keys(confAnswers).length > 0 ? computePersonalTestInsight(tests.conflicts, confAnswers) : null;
  return {
    attachmentType: attInsight ? attInsight.archetype : doneFlag.attachment ? "\u041D\u0430\u0434\u0451\u0436\u043D\u0430\u044F \u043F\u0440\u0438\u0432\u044F\u0437\u0430\u043D\u043D\u043E\u0441\u0442\u044C" : "\u041E\u0436\u0438\u0434\u0430\u0435\u0442 \u0442\u0435\u0441\u0442\u0430 \xAB\u0421\u0442\u0438\u043B\u0438 \u043F\u0440\u0438\u0432\u044F\u0437\u0430\u043D\u043D\u043E\u0441\u0442\u0438\xBB",
    topLoveLanguage: loveInsight ? loveInsight.archetype : doneFlag.loveLang ? "\u041A\u0430\u0447\u0435\u0441\u0442\u0432\u0435\u043D\u043D\u043E\u0435 \u0432\u0440\u0435\u043C\u044F" : "\u041E\u0436\u0438\u0434\u0430\u0435\u0442 \u0442\u0435\u0441\u0442\u0430 \xAB5 \u044F\u0437\u044B\u043A\u043E\u0432 \u043B\u044E\u0431\u0432\u0438\xBB",
    stressPattern: confInsight ? confInsight.archetype : doneFlag.conflicts ? "\u041A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0442\u0438\u0432\u043D\u044B\u0439 \u0434\u0438\u0430\u043B\u043E\u0433" : "\u041E\u0436\u0438\u0434\u0430\u0435\u0442 \u0442\u0435\u0441\u0442\u0430 \xAB\u041A\u043E\u043D\u0444\u043B\u0438\u043A\u0442\u044B\xBB",
    coreNeed: loveInsight?.partnerTip || attInsight?.partnerTip || confInsight?.partnerTip || (doneFlag.attachment || doneFlag.loveLang || doneFlag.conflicts ? "\u042D\u043C\u043E\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u044B\u0439 \u043E\u0442\u043A\u043B\u0438\u043A \u0438 \u0432\u0437\u0430\u0438\u043C\u043D\u0430\u044F \u043E\u043F\u043E\u0440\u0430" : "\u041E\u0436\u0438\u0434\u0430\u0435\u0442 \u043F\u0440\u043E\u0445\u043E\u0436\u0434\u0435\u043D\u0438\u044F \u0442\u0435\u0441\u0442\u043E\u0432")
  };
}
var DEFAULT_WEEKLY_PLAN = [
  {
    day: "\u041F\u043E\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u0438\u043A",
    title: "\u0423\u0442\u0440\u0435\u043D\u043D\u044F\u044F \u0437\u0430\u043A\u043B\u0430\u0434\u043A\u0430 \u043D\u0430 \u0434\u0435\u043D\u044C",
    duration: "2 \u043C\u0438\u043D\u0443\u0442\u044B",
    gottmanPrinciple: "\u041A\u0430\u0440\u0442\u0430 \u043B\u044E\u0431\u0432\u0438 (Love Map)",
    instruction: "\u0421\u043F\u0440\u043E\u0441\u0438\u0442\u0435 \u0443 \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430: \xAB\u041A\u0430\u043A\u043E\u0435 \u0433\u043B\u0430\u0432\u043D\u043E\u0435 \u0441\u043E\u0431\u044B\u0442\u0438\u0435 \u0438\u043B\u0438 \u0432\u044B\u0437\u043E\u0432 \u0436\u0434\u0451\u0442 \u0442\u0435\u0431\u044F \u0441\u0435\u0433\u043E\u0434\u043D\u044F? \u0427\u0435\u043C \u044F \u043C\u043E\u0433\u0443 \u0442\u0435\u0431\u044F \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0430\u0442\u044C?\xBB"
  },
  {
    day: "\u0421\u0440\u0435\u0434\u0430",
    title: "\u041C\u0438\u043A\u0440\u043E-\u0441\u044E\u0440\u043F\u0440\u0438\u0437 \u043D\u0430 \u044F\u0437\u044B\u043A\u0435 \u043B\u044E\u0431\u0432\u0438",
    duration: "5 \u043C\u0438\u043D\u0443\u0442",
    gottmanPrinciple: "\u042D\u043C\u043E\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u044B\u0439 \u0431\u0430\u043D\u043A\u043E\u0432\u0441\u043A\u0438\u0439 \u0441\u0447\u0451\u0442",
    instruction: "\u0421\u0434\u0435\u043B\u0430\u0439\u0442\u0435 \u043C\u0430\u043B\u0435\u043D\u044C\u043A\u043E\u0435 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435: \u0437\u0430\u043F\u0438\u0441\u043A\u0430 \u0432 \u0441\u0443\u043C\u043A\u0443 \u0441 \u043A\u043E\u043C\u043F\u043B\u0438\u043C\u0435\u043D\u0442\u043E\u043C \u0438\u043B\u0438 \u043D\u0435\u043E\u0436\u0438\u0434\u0430\u043D\u043D\u044B\u0439 \u043B\u044E\u0431\u0438\u043C\u044B\u0439 \u043A\u043E\u0444\u0435."
  },
  {
    day: "\u041F\u044F\u0442\u043D\u0438\u0446\u0430",
    title: "\xAB\u0411\u0435\u0441\u0448\u0443\u043C\u043D\u043E\u0435 \u0441\u0432\u0438\u0434\u0430\u043D\u0438\u0435\xBB",
    duration: "25 \u043C\u0438\u043D\u0443\u0442",
    gottmanPrinciple: "\u041A\u0443\u043B\u044C\u0442\u0443\u0440\u0430 \u0431\u043B\u0430\u0433\u043E\u0434\u0430\u0440\u043D\u043E\u0441\u0442\u0438",
    instruction: "\u0427\u0430\u0439 \u0438\u043B\u0438 \u043D\u0430\u043F\u0438\u0442\u043E\u043A \u0431\u0435\u0437 \u0433\u0430\u0434\u0436\u0435\u0442\u043E\u0432. \u041D\u0430\u0437\u043E\u0432\u0438\u0442\u0435 3 \u043A\u043E\u043D\u043A\u0440\u0435\u0442\u043D\u044B\u0445 \u043F\u043E\u0441\u0442\u0443\u043F\u043A\u0430 \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430 \u0437\u0430 \u043D\u0435\u0434\u0435\u043B\u044E, \u0437\u0430 \u043A\u043E\u0442\u043E\u0440\u044B\u0435 \u0432\u044B \u0438\u0441\u043A\u0440\u0435\u043D\u043D\u0435 \u0431\u043B\u0430\u0433\u043E\u0434\u0430\u0440\u043D\u044B."
  },
  {
    day: "\u0412\u043E\u0441\u043A\u0440\u0435\u0441\u0435\u043D\u044C\u0435",
    title: "\u041D\u0435\u0434\u0435\u043B\u044C\u043D\u044B\u0439 \u043F\u0443\u043B\u044C\u0441 \u0432 Loop",
    duration: "3 \u043C\u0438\u043D\u0443\u0442\u044B",
    gottmanPrinciple: "\u041A\u0430\u043B\u0438\u0431\u0440\u043E\u0432\u043A\u0430 \u0431\u043B\u0438\u0437\u043E\u0441\u0442\u0438",
    instruction: "\u041F\u0440\u043E\u0439\u0434\u0438\u0442\u0435 \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u043D\u044B\u0439 \u0447\u0435\u043A\u0438\u043D \u043F\u0443\u043B\u044C\u0441\u0430 \u043D\u0435\u0434\u0435\u043B\u0438 \u0438 \u043E\u0442\u043C\u0435\u0442\u044C\u0442\u0435 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043D\u044B\u0435 \u0447\u0435\u043B\u043B\u0435\u043D\u0434\u0436\u0438."
  }
];
function calculateCoupleAnalysis(profile, pulseHistory, tests) {
  const p1 = profile.partner1;
  const p2 = profile.partner2;
  const testAttachment = tests.find((t) => t.id === "TEST-S1" || t.slug === "attachment-style");
  const testLoveLang = tests.find((t) => t.id === "TEST-S2" || t.slug === "five-love-languages" || t.slug === "love-languages");
  const testConflicts = tests.find((t) => t.id === "TEST-S3" || t.id === "TEST-D2" || t.slug === "gottman-four-horsemen");
  const testValues = tests.find((t) => t.id === "TEST-C1" || t.id === "TEST-D1" || t.slug === "ideal-day" || t.slug === "family-scripts");
  const testIntimacy = tests.find((t) => t.id === "TEST-S4" || t.slug === "sternberg-love-triangle");
  const p1CompletedCount = tests.filter((t) => t.partner1Done).length;
  const p2CompletedCount = tests.filter((t) => t.partner2Done).length;
  const bothCompletedCount = tests.filter((t) => t.partner1Done && t.partner2Done).length;
  const completedTestsCount = tests.filter((t) => t.partner1Done || t.partner2Done).length;
  const totalTestsCount = tests.length || 7;
  const isCoupleReportReady = p1CompletedCount > 0 && p2CompletedCount > 0 && bothCompletedCount > 0;
  const p1Pulses = pulseHistory.filter((p) => p.author === "partner1");
  const p2Pulses = pulseHistory.filter((p) => p.author === "partner2");
  const hasPulseData = p1Pulses.length > 0 || p2Pulses.length > 0;
  const makeDim = (key, label, test, baseDesc, completedDesc) => {
    const p1Done = !!test?.partner1Done;
    const p2Done = !!test?.partner2Done;
    const isCompleted = p1Done && p2Done;
    const realP1 = p1Done ? scorePartnerDimension(key, test, test?.partner1Answers) : null;
    const realP2 = p2Done ? scorePartnerDimension(key, test, test?.partner2Answers) : null;
    if (!isCompleted) {
      return {
        key,
        label,
        p1Score: p1Done ? realP1 ?? 86 : 0,
        p2Score: p2Done ? realP2 ?? 88 : 0,
        averageScore: 0,
        status: "growth",
        description: p1Done && !p2Done ? `\u041E\u0436\u0438\u0434\u0430\u0435\u0442 \u043F\u0440\u043E\u0445\u043E\u0436\u0434\u0435\u043D\u0438\u044F \u043E\u0442 ${p2.name || "\u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430"}` : !p1Done && p2Done ? `\u041E\u0436\u0438\u0434\u0430\u0435\u0442 \u043F\u0440\u043E\u0445\u043E\u0436\u0434\u0435\u043D\u0438\u044F \u043E\u0442 ${p1.name || "\u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430"}` : baseDesc,
        isCompleted: false
      };
    }
    const p1Score = realP1 ?? 88;
    const p2Score = realP2 ?? 90;
    let avg = Math.round((p1Score + p2Score) / 2);
    let dynamicDesc = completedDesc;
    const hasBothAnswers = !!test && !!test.partner1Answers && Object.keys(test.partner1Answers).length > 0 && !!test.partner2Answers && Object.keys(test.partner2Answers).length > 0;
    if (hasBothAnswers && test) {
      const pairComparison = computePairTestComparison(
        test,
        test.partner1Answers,
        test.partner2Answers,
        p1.name || "\u041F\u0430\u0440\u0442\u043D\u0451\u0440 1",
        p2.name || "\u041F\u0430\u0440\u0442\u043D\u0451\u0440 2"
      );
      if (key === "love_languages" || key === "values") {
        avg = clampScore(0.35 * ((p1Score + p2Score) / 2) + 0.65 * pairComparison.synergyScore);
      } else {
        avg = clampScore(0.65 * ((p1Score + p2Score) / 2) + 0.35 * pairComparison.synergyScore);
      }
      dynamicDesc = pairComparison.synergySummary;
    }
    return {
      key,
      label,
      p1Score,
      p2Score,
      averageScore: avg,
      status: avg >= 80 ? "excellent" : avg >= 60 ? "good" : "growth",
      description: dynamicDesc,
      isCompleted: true
    };
  };
  const dimAttachment = makeDim(
    "attachment",
    "\u0421\u0442\u0438\u043B\u044C \u043F\u0440\u0438\u0432\u044F\u0437\u0430\u043D\u043D\u043E\u0441\u0442\u0438 & \u0411\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u044C",
    testAttachment,
    "\u041E\u043F\u0440\u043E\u0441\u043D\u0438\u043A \xAB\u0421\u0442\u0438\u043B\u0438 \u043F\u0440\u0438\u0432\u044F\u0437\u0430\u043D\u043D\u043E\u0441\u0442\u0438 (ECR)\xBB \u0435\u0449\u0451 \u043D\u0435 \u043F\u0440\u043E\u0439\u0434\u0435\u043D.",
    "\u0412\u044B\u0441\u043E\u043A\u0438\u0439 \u0443\u0440\u043E\u0432\u0435\u043D\u044C \u044D\u043C\u043E\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u043E\u0439 \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u0438, \u043F\u043E\u043D\u0438\u043C\u0430\u043D\u0438\u0435 \u0442\u0440\u0438\u0433\u0433\u0435\u0440\u043E\u0432 \u0434\u0438\u0441\u0442\u0430\u043D\u0446\u0438\u0438."
  );
  const dimLoveLanguages = makeDim(
    "love_languages",
    "\u042F\u0437\u044B\u043A\u0438 \u043B\u044E\u0431\u0432\u0438 & \u0412\u0437\u0430\u0438\u043C\u043D\u0430\u044F \u0437\u0430\u0431\u043E\u0442\u0430",
    testLoveLang,
    "\u041E\u043F\u0440\u043E\u0441\u043D\u0438\u043A \xAB5 \u044F\u0437\u044B\u043A\u043E\u0432 \u043B\u044E\u0431\u0432\u0438 (\u0427\u0435\u043F\u043C\u0435\u043D)\xBB \u043E\u0436\u0438\u0434\u0430\u0435\u0442 \u043F\u0440\u043E\u0445\u043E\u0436\u0434\u0435\u043D\u0438\u044F.",
    "\u0421\u043E\u0432\u043F\u0430\u0434\u0435\u043D\u0438\u0435 \u043A\u0430\u043D\u0430\u043B\u043E\u0432 \u0432\u043D\u0438\u043C\u0430\u043D\u0438\u044F: \u043A\u0430\u0447\u0435\u0441\u0442\u0432\u0435\u043D\u043D\u043E\u0435 \u0432\u0440\u0435\u043C\u044F \u0438 \u0441\u043B\u043E\u0432\u0430 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u043A\u0438."
  );
  const dimConflicts = makeDim(
    "conflicts",
    "\u0423\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435 \u043A\u043E\u043D\u0444\u043B\u0438\u043A\u0442\u0430\u043C\u0438 (\u0413\u043E\u0442\u0442\u043C\u0430\u043D)",
    testConflicts,
    "\u041E\u043F\u0440\u043E\u0441\u043D\u0438\u043A \xAB\u041A\u043E\u043D\u0444\u043B\u0438\u043A\u0442\u044B & 4 \u0432\u0441\u0430\u0434\u043D\u0438\u043A\u0430\xBB \u043E\u0436\u0438\u0434\u0430\u0435\u0442 \u043F\u0440\u043E\u0445\u043E\u0436\u0434\u0435\u043D\u0438\u044F.",
    "\u0423\u043C\u0435\u043D\u0438\u0435 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C \u043C\u044F\u0433\u043A\u0438\u0439 \u0441\u0442\u0430\u0440\u0442, \u0433\u043E\u0442\u043E\u0432\u043D\u043E\u0441\u0442\u044C \u043A \u0434\u0435\u044D\u0441\u043A\u0430\u043B\u0430\u0446\u0438\u0438 \u0441\u043F\u043E\u0440\u043E\u0432."
  );
  const dimValues = makeDim(
    "values",
    "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u044F \u0446\u0435\u043D\u043D\u043E\u0441\u0442\u0435\u0439 & \u0411\u0443\u0434\u0443\u0449\u0435\u0435",
    testValues,
    "\u041E\u043F\u0440\u043E\u0441\u043D\u0438\u043A \xAB\u0421\u0435\u043C\u0435\u0439\u043D\u044B\u0435 \u0441\u0446\u0435\u043D\u0430\u0440\u0438\u0438 \u0438 \u0446\u0435\u043D\u043D\u043E\u0441\u0442\u0438\xBB \u043E\u0436\u0438\u0434\u0430\u0435\u0442 \u043F\u0440\u043E\u0445\u043E\u0436\u0434\u0435\u043D\u0438\u044F.",
    "\u0415\u0434\u0438\u043D\u044B\u0439 \u0432\u0437\u0433\u043B\u044F\u0434 \u043D\u0430 \u0444\u0438\u043D\u0430\u043D\u0441\u044B, \u0441\u0435\u043C\u0435\u0439\u043D\u044B\u0439 \u0443\u043A\u043B\u0430\u0434, \u0446\u0435\u043B\u0438 \u0438 \u0440\u0430\u0441\u043F\u0440\u0435\u0434\u0435\u043B\u0435\u043D\u0438\u0435 \u0440\u043E\u043B\u0435\u0439."
  );
  const dimIntimacy = makeDim(
    "intimacy",
    "\u042D\u043C\u043E\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u0430\u044F & \u0427\u0443\u0432\u0441\u0442\u0432\u0435\u043D\u043D\u0430\u044F \u0431\u043B\u0438\u0437\u043E\u0441\u0442\u044C",
    testIntimacy,
    "\u041E\u043F\u0440\u043E\u0441\u043D\u0438\u043A \xAB\u0422\u0440\u0435\u0443\u0433\u043E\u043B\u044C\u043D\u0438\u043A \u043B\u044E\u0431\u0432\u0438 (\u0421\u0442\u0435\u0440\u043D\u0431\u0435\u0440\u0433)\xBB \u043E\u0436\u0438\u0434\u0430\u0435\u0442 \u043F\u0440\u043E\u0445\u043E\u0436\u0434\u0435\u043D\u0438\u044F.",
    "\u0413\u043B\u0443\u0431\u043E\u043A\u0430\u044F \u0438\u0441\u043A\u0440\u0435\u043D\u043D\u043E\u0441\u0442\u044C, \u0434\u043E\u0432\u0435\u0440\u0438\u0435 \u0438 \u0440\u043E\u043C\u0430\u043D\u0442\u0438\u0447\u0435\u0441\u043A\u0430\u044F \u0441\u043E\u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430."
  );
  let dimLifestyle;
  if (hasPulseData) {
    const avgPulseP1 = p1Pulses.length ? Math.round(p1Pulses.reduce((s, p) => s + p.closeness, 0) / p1Pulses.length * 10) : 0;
    const avgPulseP2 = p2Pulses.length ? Math.round(p2Pulses.reduce((s, p) => s + p.closeness, 0) / p2Pulses.length * 10) : 0;
    const avg = Math.round((avgPulseP1 + avgPulseP2) / (avgPulseP1 > 0 && avgPulseP2 > 0 ? 2 : 1));
    dimLifestyle = {
      key: "lifestyle",
      label: "\u0420\u0438\u0442\u043C \u0436\u0438\u0437\u043D\u0438 & \u0411\u0430\u043B\u0430\u043D\u0441 \xAB\u041C\u044B / \u042F\xBB",
      p1Score: avgPulseP1,
      p2Score: avgPulseP2,
      averageScore: avg,
      status: avg >= 80 ? "excellent" : "good",
      description: "\u0420\u0430\u0441\u0441\u0447\u0438\u0442\u0430\u043D\u043E \u043D\u0430 \u043E\u0441\u043D\u043E\u0432\u0435 \u0435\u0436\u0435\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u043E\u0433\u043E \u043F\u0443\u043B\u044C\u0441\u0430 \u043F\u0430\u0440\u044B.",
      isCompleted: true
    };
  } else {
    dimLifestyle = {
      key: "lifestyle",
      label: "\u0420\u0438\u0442\u043C \u0436\u0438\u0437\u043D\u0438 & \u0411\u0430\u043B\u0430\u043D\u0441 \xAB\u041C\u044B / \u042F\xBB",
      p1Score: 0,
      p2Score: 0,
      averageScore: 0,
      status: "growth",
      description: "\u041E\u0442\u043C\u0435\u0447\u0430\u0439\u0442\u0435 \u0435\u0436\u0435\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u044B\u0439 \u043F\u0443\u043B\u044C\u0441 \u043F\u0430\u0440\u044B, \u0447\u0442\u043E\u0431\u044B \u043E\u0442\u043A\u0430\u043B\u0438\u0431\u0440\u043E\u0432\u0430\u0442\u044C \u044D\u0442\u0443 \u0448\u043A\u0430\u043B\u0443.",
      isCompleted: false
    };
  }
  const dimensions = [
    dimAttachment,
    dimLoveLanguages,
    dimConflicts,
    dimValues,
    dimIntimacy,
    dimLifestyle
  ];
  const completedDimensions = dimensions.filter((d) => d.isCompleted);
  const hasData = completedDimensions.length > 0;
  const partner1Profile = buildPartnerProfileSummary(
    {
      attachment: !!testAttachment?.partner1Done,
      loveLang: !!testLoveLang?.partner1Done,
      conflicts: !!testConflicts?.partner1Done
    },
    { attachment: testAttachment, loveLang: testLoveLang, conflicts: testConflicts },
    "partner1"
  );
  const partner2Profile = buildPartnerProfileSummary(
    {
      attachment: !!testAttachment?.partner2Done,
      loveLang: !!testLoveLang?.partner2Done,
      conflicts: !!testConflicts?.partner2Done
    },
    { attachment: testAttachment, loveLang: testLoveLang, conflicts: testConflicts },
    "partner2"
  );
  if (!isCoupleReportReady) {
    const waitingForName = p1CompletedCount > p2CompletedCount ? p2.name || "\u041F\u0430\u0440\u0442\u043D\u0451\u0440 2" : p2CompletedCount > p1CompletedCount ? p1.name || "\u041F\u0430\u0440\u0442\u043D\u0451\u0440 1" : null;
    const completedLeaderCount = Math.max(p1CompletedCount, p2CompletedCount);
    const leaderName = p1CompletedCount >= p2CompletedCount ? p1.name : p2.name;
    const pendingSummary = completedLeaderCount > 0 ? `${leaderName} \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u043B(\u0430) ${completedLeaderCount} \u0438\u0437 ${totalTestsCount} \u043E\u043F\u0440\u043E\u0441\u043D\u0438\u043A\u043E\u0432. \u041E\u0436\u0438\u0434\u0430\u0435\u043C \u043F\u0440\u043E\u0445\u043E\u0436\u0434\u0435\u043D\u0438\u044F \u0442\u0435\u0441\u0442\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u044F \u043E\u0442 ${waitingForName || "\u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430"}, \u0447\u0442\u043E\u0431\u044B \u0441\u043E\u0441\u0442\u0430\u0432\u0438\u0442\u044C \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u043D\u044B\u0439 \u043F\u0441\u0438\u0445\u043E\u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u043F\u0430\u0441\u043F\u043E\u0440\u0442 \u0441\u043E\u044E\u0437\u0430 \u0438 \u0440\u0430\u0441\u0441\u0447\u0438\u0442\u0430\u0442\u044C \u0440\u0430\u0434\u0430\u0440 \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u0438\u043C\u043E\u0441\u0442\u0438.` : `\u0412\u044B \u043F\u043E\u043A\u0430 \u043D\u0435 \u043F\u0440\u043E\u0448\u043B\u0438 \u043D\u0438 \u043E\u0434\u043D\u043E\u0433\u043E \u043F\u0441\u0438\u0445\u043E\u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u043E\u0433\u043E \u0442\u0435\u0441\u0442\u0430. \u041F\u0440\u043E\u0439\u0434\u0438\u0442\u0435 \u043F\u0435\u0440\u0432\u044B\u0439 \u0442\u0435\u0441\u0442 \u0432\u0434\u0432\u043E\u0451\u043C \u0438\u043B\u0438 \u043F\u043E \u043E\u0442\u0434\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u0438, \u0447\u0442\u043E\u0431\u044B \u0441\u0438\u0441\u0442\u0435\u043C\u0430 \u0441\u043C\u043E\u0433\u043B\u0430 \u0441\u043E\u0441\u0442\u0430\u0432\u0438\u0442\u044C \u0440\u0430\u0434\u0430\u0440 \u043E\u0442\u043D\u043E\u0448\u0435\u043D\u0438\u0439 \u0441\u043E\u044E\u0437\u0430 ${p1.name} \u0438 ${p2.name}.`;
    return {
      hasData: completedLeaderCount > 0,
      isCoupleReportReady: false,
      waitingFor: waitingForName,
      completedTestsCount,
      totalTestsCount,
      p1CompletedCount,
      p2CompletedCount,
      bothCompletedCount,
      compatibilityScore: null,
      archetypeTitle: null,
      archetypeSubtitle: null,
      summary: pendingSummary,
      dimensions,
      strengths: [],
      growthZones: [],
      partner1Profile,
      partner2Profile,
      weeklyActionPlan: DEFAULT_WEEKLY_PLAN
    };
  }
  const compatibilityScore = Math.round(
    completedDimensions.reduce((acc, curr) => acc + curr.averageScore, 0) / (completedDimensions.length || 1)
  );
  let archetypeTitle = "\xAB\u041E\u0441\u043E\u0437\u043D\u0430\u043D\u043D\u044B\u0439 \u0442\u0430\u043D\u0434\u0435\u043C & \u041A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0442\u0438\u0432\u043D\u044B\u0439 \u0434\u0438\u0430\u043B\u043E\u0433\xBB";
  let archetypeSubtitle = "\u041D\u0430\u0447\u0430\u043B\u043E \u043F\u0441\u0438\u0445\u043E\u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u043E\u0439 \u043A\u0430\u043B\u0438\u0431\u0440\u043E\u0432\u043A\u0438 \u043F\u0430\u0440\u044B";
  if (bothCompletedCount >= 5) {
    archetypeTitle = "\xAB\u041D\u0430\u0434\u0451\u0436\u043D\u0430\u044F \u0433\u0430\u0432\u0430\u043D\u044C & \u041E\u0431\u0449\u0438\u0439 \u0433\u043E\u0440\u0438\u0437\u043E\u043D\u0442\xBB";
    archetypeSubtitle = "\u041F\u0441\u0438\u0445\u043E\u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u0430\u0440\u0445\u0435\u0442\u0438\u043F: \u041E\u0441\u043E\u0437\u043D\u0430\u043D\u043D\u044B\u0435 \u0441\u043E\u044E\u0437\u043D\u0438\u043A\u0438 \u0441 \u0432\u044B\u0441\u043E\u043A\u0438\u043C \u044D\u043C\u043E\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u044B\u043C \u0438\u043D\u0442\u0435\u043B\u043B\u0435\u043A\u0442\u043E\u043C";
  } else if (bothCompletedCount >= 3) {
    archetypeTitle = "\xAB\u0413\u043B\u0443\u0431\u043E\u043A\u0438\u0439 \u043A\u043E\u043D\u0442\u0430\u043A\u0442 & \u0412\u0437\u0430\u0438\u043C\u043D\u0430\u044F \u043E\u043F\u043E\u0440\u0430\xBB";
    archetypeSubtitle = "\u041F\u0441\u0438\u0445\u043E\u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u0430\u0440\u0445\u0435\u0442\u0438\u043F: \u041F\u0430\u0440\u0442\u043D\u0451\u0440\u044B \u043D\u0430 \u044D\u0442\u0430\u043F\u0435 \u0443\u0433\u043B\u0443\u0431\u043B\u0435\u043D\u0438\u044F \u044D\u043C\u043E\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u043E\u0439 \u0441\u0432\u044F\u0437\u0438";
  } else {
    archetypeTitle = "\xAB\u041E\u0441\u043E\u0437\u043D\u0430\u043D\u043D\u044B\u0439 \u0442\u0430\u043D\u0434\u0435\u043C & \u0412\u0437\u0430\u0438\u043C\u043D\u044B\u0439 \u0434\u0438\u0430\u043B\u043E\u0433\xBB";
    archetypeSubtitle = `\u041F\u0440\u043E\u0439\u0434\u0435\u043D\u043E ${bothCompletedCount} \u0438\u0437 ${totalTestsCount} \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u043D\u044B\u0445 \u043E\u043F\u0440\u043E\u0441\u043D\u0438\u043A\u043E\u0432`;
  }
  const summary = `${p1.name} \u0438 ${p2.name} \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u043B\u0438 ${bothCompletedCount} \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u043D\u044B\u0445 \u043E\u043F\u0440\u043E\u0441\u043D\u0438\u043A\u043E\u0432 \u0438\u0437 ${totalTestsCount}. \u0422\u0435\u043A\u0443\u0449\u0438\u0439 \u0438\u043D\u0434\u0435\u043A\u0441 \u0433\u0430\u0440\u043C\u043E\u043D\u0438\u0438 \u043D\u0430 \u043E\u0441\u043D\u043E\u0432\u0435 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0451\u043D\u043D\u044B\u0445 \u0448\u043A\u0430\u043B \u0441\u043E\u0441\u0442\u0430\u0432\u043B\u044F\u0435\u0442 ${compatibilityScore}%. ${bothCompletedCount < totalTestsCount ? `\u041F\u0440\u043E\u0439\u0434\u0438\u0442\u0435 \u043E\u0441\u0442\u0430\u0432\u0448\u0438\u0435\u0441\u044F ${totalTestsCount - bothCompletedCount} \u043E\u043F\u0440\u043E\u0441\u043D\u0438\u043A\u0430, \u0447\u0442\u043E\u0431\u044B \u043E\u0442\u043A\u0440\u044B\u0442\u044C \u043F\u043E\u043B\u043D\u044B\u0439 \u043F\u0441\u0438\u0445\u043E\u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u043F\u0430\u0441\u043F\u043E\u0440\u0442 \u043F\u0430\u0440\u044B.` : "\u0412\u0441\u0435 \u0431\u0430\u0437\u043E\u0432\u044B\u0435 \u043E\u0441\u0438 \u043E\u0442\u043D\u043E\u0448\u0435\u043D\u0438\u0439 \u043E\u0442\u043A\u0430\u043B\u0438\u0431\u0440\u043E\u0432\u0430\u043D\u044B \u0438 \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0438\u0440\u043E\u0432\u0430\u043D\u044B."}`;
  const strengths = [];
  if (dimAttachment.isCompleted && dimAttachment.averageScore >= 65) {
    strengths.push({
      title: "\u042D\u043C\u043E\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u0430\u044F \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u044C \u0438 \u0432\u0430\u043B\u0438\u0434\u0430\u0446\u0438\u044F",
      description: `${p1.name} (${partner1Profile.attachmentType}) \u0438 ${p2.name} (${partner2Profile.attachmentType}) \u0444\u043E\u0440\u043C\u0438\u0440\u0443\u044E\u0442 \u0443\u0441\u0442\u043E\u0439\u0447\u0438\u0432\u0443\u044E \u043E\u043F\u043E\u0440\u0443 \u0432 \u043F\u0430\u0440\u0435.`,
      icon: "ShieldHeart",
      metricTag: `${dimAttachment.averageScore}% \u0434\u043E\u0432\u0435\u0440\u0438\u0435`
    });
  }
  if (dimLoveLanguages.isCompleted && dimLoveLanguages.averageScore >= 65) {
    strengths.push({
      title: "\u0412\u0437\u0430\u0438\u043C\u043E\u0434\u043E\u043F\u043E\u043B\u043D\u044F\u0435\u043C\u043E\u0441\u0442\u044C \u044F\u0437\u044B\u043A\u043E\u0432 \u043B\u044E\u0431\u0432\u0438",
      description: `\u0412\u0435\u0434\u0443\u0449\u0438\u0435 \u043A\u0430\u043D\u0430\u043B\u044B \u0432\u043D\u0438\u043C\u0430\u043D\u0438\u044F: ${p1.name} \u2014 \xAB${partner1Profile.topLoveLanguage}\xBB, ${p2.name} \u2014 \xAB${partner2Profile.topLoveLanguage}\xBB.`,
      icon: "HeartHandshake",
      metricTag: `${dimLoveLanguages.averageScore}% \u0437\u0430\u0431\u043E\u0442\u0430`
    });
  }
  if (dimConflicts.isCompleted && dimConflicts.averageScore >= 65) {
    strengths.push({
      title: "\u0423\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435 \u0440\u0430\u0437\u043D\u043E\u0433\u043B\u0430\u0441\u0438\u044F\u043C\u0438 \u043F\u043E \u0413\u043E\u0442\u0442\u043C\u0430\u043D\u0443",
      description: "\u0412\u044B \u0441\u043F\u043E\u0441\u043E\u0431\u043D\u044B \u0441\u043B\u044B\u0448\u0430\u0442\u044C \u0430\u0440\u0433\u0443\u043C\u0435\u043D\u0442\u044B \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430, \u0432\u043E\u0432\u0440\u0435\u043C\u044F \u0431\u0440\u0430\u0442\u044C \u043F\u0430\u0443\u0437\u0443 \u0438 \u0438\u0437\u0431\u0435\u0433\u0430\u0442\u044C \u0441\u0430\u0440\u043A\u0430\u0437\u043C\u0430.",
      icon: "CheckCircle2",
      metricTag: `${dimConflicts.averageScore}% \u043C\u044F\u0433\u043A\u0438\u0439 \u0441\u0442\u0430\u0440\u0442`
    });
  }
  if (dimValues.isCompleted && dimValues.averageScore >= 65) {
    strengths.push({
      title: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u044F \u0434\u043E\u043B\u0433\u043E\u0441\u0440\u043E\u0447\u043D\u044B\u0445 \u0446\u0435\u043D\u043D\u043E\u0441\u0442\u0435\u0439",
      description: "\u041E\u0431\u0449\u0435\u0435 \u0432\u0438\u0434\u0435\u043D\u0438\u0435 \u0441\u0435\u043C\u0435\u0439\u043D\u044B\u0445 \u043F\u043B\u0430\u043D\u043E\u0432, \u0440\u0430\u0441\u043F\u0440\u0435\u0434\u0435\u043B\u0435\u043D\u0438\u044F \u0440\u043E\u043B\u0435\u0439 \u0438 \u043B\u0438\u0447\u043D\u043E\u0439 \u0430\u0432\u0442\u043E\u043D\u043E\u043C\u0438\u0438.",
      icon: "Compass",
      metricTag: `${dimValues.averageScore}% \u0446\u0435\u043D\u043D\u043E\u0441\u0442\u0438`
    });
  }
  if (dimIntimacy.isCompleted && dimIntimacy.averageScore >= 65) {
    strengths.push({
      title: "\u0427\u0443\u0432\u0441\u0442\u0432\u0435\u043D\u043D\u0430\u044F \u0431\u043B\u0438\u0437\u043E\u0441\u0442\u044C & \u0420\u043E\u043C\u0430\u043D\u0442\u0438\u0447\u0435\u0441\u043A\u0430\u044F \u0438\u0441\u043A\u0440\u0430",
      description: "\u0413\u043B\u0443\u0431\u043E\u043A\u0430\u044F \u0438\u0441\u043A\u0440\u0435\u043D\u043D\u043E\u0441\u0442\u044C, \u0434\u043E\u0432\u0435\u0440\u0438\u0435 \u0434\u0440\u0443\u0433 \u0434\u0440\u0443\u0433\u0443 \u0438 \u0441\u043F\u043E\u0441\u043E\u0431\u043D\u043E\u0441\u0442\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u0442\u044C \u0440\u043E\u043C\u0430\u043D\u0442\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u0442\u0440\u0435\u043F\u0435\u0442 \u0432 \u0431\u0443\u0434\u043D\u044F\u0445.",
      icon: "Sparkles",
      metricTag: `${dimIntimacy.averageScore}% \u0438\u043D\u0442\u0438\u043C\u043D\u043E\u0441\u0442\u044C`
    });
  }
  if (dimLifestyle.isCompleted && dimLifestyle.averageScore >= 65) {
    strengths.push({
      title: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u044F \u0431\u0438\u043E\u0440\u0438\u0442\u043C\u043E\u0432 & \u0411\u0430\u043B\u0430\u043D\u0441 \xAB\u041C\u044B / \u042F\xBB",
      description: "\u0413\u0430\u0440\u043C\u043E\u043D\u0438\u0447\u043D\u044B\u0439 \u0431\u0430\u043B\u0430\u043D\u0441 \u043C\u0435\u0436\u0434\u0443 \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u043D\u044B\u043C\u0438 \u0432\u043F\u0435\u0447\u0430\u0442\u043B\u0435\u043D\u0438\u044F\u043C\u0438 \u0438 \u0443\u0432\u0430\u0436\u0435\u043D\u0438\u0435\u043C \u043A \u043B\u0438\u0447\u043D\u043E\u043C\u0443 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0443 \u043A\u0430\u0436\u0434\u043E\u0433\u043E.",
      icon: "Sun",
      metricTag: `${dimLifestyle.averageScore}% \u0431\u0438\u043E\u0440\u0438\u0442\u043C\u044B`
    });
  }
  if (strengths.length === 0 && completedDimensions.length > 0) {
    const topDim = [...completedDimensions].sort((a, b) => b.averageScore - a.averageScore)[0];
    strengths.push({
      title: `\u0422\u043E\u0447\u043A\u0430 \u043E\u043F\u043E\u0440\u044B: ${topDim.label}`,
      description: `\u0413\u043E\u0442\u043E\u0432\u043D\u043E\u0441\u0442\u044C ${p1.name} \u0438 ${p2.name} \u0447\u0435\u0441\u0442\u043D\u043E \u0438\u0441\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u0442\u044C \u0441\u0432\u043E\u0438 \u0440\u0435\u0430\u043A\u0446\u0438\u0438 \u2014 \u0433\u043B\u0430\u0432\u043D\u044B\u0439 \u0440\u0435\u0441\u0443\u0440\u0441 \u0434\u043B\u044F \u0440\u043E\u0441\u0442\u0430 \u0431\u043B\u0438\u0437\u043E\u0441\u0442\u0438.`,
      icon: "ShieldHeart",
      metricTag: `${topDim.averageScore}% \u0431\u0430\u0437\u0430`
    });
  }
  const growthZones = [];
  if (dimConflicts.isCompleted && dimConflicts.averageScore < 70) {
    growthZones.push({
      title: "\u0421\u043D\u0438\u0436\u0435\u043D\u0438\u0435 \u044D\u0441\u043A\u0430\u043B\u0430\u0446\u0438\u0438 \u0432 \u0441\u043F\u043E\u0440\u0430\u0445 (\u0410\u043D\u0442\u0438\u0434\u043E\u0442 \u0413\u043E\u0442\u0442\u043C\u0430\u043D\u0430)",
      description: `\u041F\u043E \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u0430\u043C \u0442\u0435\u0441\u0442\u0430 \xAB\u041A\u043E\u043D\u0444\u043B\u0438\u043A\u0442\u044B\xBB \u0438\u043D\u0434\u0435\u043A\u0441 \u043A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u0438 \u0441\u0435\u0439\u0447\u0430\u0441 ${dimConflicts.averageScore}%. \u0412 \u043D\u0430\u043F\u0440\u044F\u0436\u0451\u043D\u043D\u044B\u0435 \u043C\u043E\u043C\u0435\u043D\u0442\u044B \u043C\u043E\u0433\u0443\u0442 \u0432\u043A\u043B\u044E\u0447\u0430\u0442\u044C\u0441\u044F \u0437\u0430\u0449\u0438\u0442\u043D\u044B\u0435 \u0440\u0435\u0430\u043A\u0446\u0438\u0438 (${p1.name}: ${partner1Profile.stressPattern}, ${p2.name}: ${partner2Profile.stressPattern}).`,
      risk: "\u041F\u0435\u0440\u0435\u0445\u043E\u0434 \u043E\u0442 \u043E\u0431\u0441\u0443\u0436\u0434\u0435\u043D\u0438\u044F \u043A\u043E\u043D\u043A\u0440\u0435\u0442\u043D\u043E\u0439 \u0437\u0430\u0434\u0430\u0447\u0438 \u043A \u0432\u0437\u0430\u0438\u043C\u043D\u044B\u043C \u0443\u043F\u0440\u0451\u043A\u0430\u043C \u0438\u043B\u0438 \u044D\u043C\u043E\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u043E\u043C\u0443 \u0437\u0430\u043A\u0440\u044B\u0442\u0438\u044E.",
      antidote: "\u0412\u0432\u043E\u0434\u0438\u0442\u0435 \u043F\u0440\u0430\u0432\u0438\u043B\u043E \xAB\u0421\u0442\u043E\u043F-\u0441\u043B\u043E\u0432\u043E + 20 \u043C\u0438\u043D\u0443\u0442 \u043F\u0430\u0443\u0437\u044B\xBB \u0441 \u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u043C \u043E\u0431\u0435\u0449\u0430\u043D\u0438\u0435\u043C \u0432\u0435\u0440\u043D\u0443\u0442\u044C\u0441\u044F \u043A \u0440\u0430\u0437\u0433\u043E\u0432\u043E\u0440\u0443.",
      gottmanExercise: "\xAB\u041C\u044F\u0433\u043A\u0438\u0439 \u0441\u0442\u0430\u0440\u0442\xBB: \u043D\u0430\u0447\u0438\u043D\u0430\u0439\u0442\u0435 \u0441 \xAB\u042F \u0447\u0443\u0432\u0441\u0442\u0432\u0443\u044E... \u043F\u043E \u043F\u043E\u0432\u043E\u0434\u0443 \u0441\u0438\u0442\u0443\u0430\u0446\u0438\u0438... \u043C\u043D\u0435 \u0432\u0430\u0436\u043D\u043E...\xBB \u0431\u0435\u0437 \u0441\u043B\u043E\u0432\u0430 \xAB\u0442\u044B \u0432\u0441\u0435\u0433\u0434\u0430\xBB."
    });
  }
  if (dimAttachment.isCompleted && dimAttachment.averageScore < 70) {
    growthZones.push({
      title: "\u0422\u0430\u043D\u0435\u0446 \u0434\u0438\u0441\u0442\u0430\u043D\u0446\u0438\u0438 \u0438 \u043F\u0440\u0438\u0431\u043B\u0438\u0436\u0435\u043D\u0438\u044F (\u042D\u0424\u0422)",
      description: `\u0418\u043D\u0434\u0435\u043A\u0441 \u044D\u043C\u043E\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u043E\u0439 \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u0438 \u2014 ${dimAttachment.averageScore}%. \u0420\u0430\u0437\u043D\u044B\u0435 \u0441\u0442\u0438\u043B\u0438 \u043F\u0440\u0438\u0432\u044F\u0437\u0430\u043D\u043D\u043E\u0441\u0442\u0438 (${partner1Profile.attachmentType} \u0438 ${partner2Profile.attachmentType}) \u0442\u0440\u0435\u0431\u0443\u044E\u0442 \u044F\u0432\u043D\u044B\u0445 \u0441\u0438\u0433\u043D\u0430\u043B\u043E\u0432 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u043A\u0438 \u0432 \u0441\u0442\u0440\u0435\u0441\u0441\u0435.`,
      risk: "\u041E\u0434\u0438\u043D \u043F\u0430\u0440\u0442\u043D\u0451\u0440 \u043C\u043E\u0436\u0435\u0442 \u0442\u0440\u0435\u0431\u043E\u0432\u0430\u0442\u044C \u0441\u0440\u043E\u0447\u043D\u043E\u0433\u043E \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u044F \u043B\u044E\u0431\u0432\u0438, \u043F\u043E\u043A\u0430 \u0434\u0440\u0443\u0433\u043E\u0439 \u0438\u043D\u0441\u0442\u0438\u043D\u043A\u0442\u0438\u0432\u043D\u043E \u0443\u0445\u043E\u0434\u0438\u0442 \u0432 \u0442\u0438\u0448\u0438\u043D\u0443.",
      antidote: "\u041D\u0430\u0437\u044B\u0432\u0430\u0439\u0442\u0435 \u0446\u0438\u043A\u043B \u0432\u0441\u043B\u0443\u0445: \xAB\u041A\u0430\u0436\u0435\u0442\u0441\u044F, \u043C\u044B \u0441\u043D\u043E\u0432\u0430 \u043F\u043E\u043F\u0430\u043B\u0438 \u0432 \u043D\u0430\u0448 \u0437\u0430\u043C\u043A\u043D\u0443\u0442\u044B\u0439 \u043A\u0440\u0443\u0433, \u0430 \u043D\u0430 \u0441\u0430\u043C\u043E\u043C \u0434\u0435\u043B\u0435 \u043C\u043D\u0435 \u043F\u0440\u043E\u0441\u0442\u043E \u043D\u0435 \u0445\u0432\u0430\u0442\u0430\u0435\u0442 \u0442\u0435\u0431\u044F\xBB.",
      gottmanExercise: "\xAB\u0420\u0438\u0442\u0443\u0430\u043B \u0432\u043E\u0441\u0441\u043E\u0435\u0434\u0438\u043D\u0435\u043D\u0438\u044F\xBB: 6-\u0441\u0435\u043A\u0443\u043D\u0434\u043D\u044B\u0439 \u043F\u043E\u0446\u0435\u043B\u0443\u0439 \u0438 2 \u043C\u0438\u043D\u0443\u0442\u044B \u043E\u0431\u044A\u044F\u0442\u0438\u0439 \u043F\u0440\u0438 \u0432\u0441\u0442\u0440\u0435\u0447\u0435 \u043F\u043E\u0441\u043B\u0435 \u0440\u0430\u0431\u043E\u0447\u0435\u0433\u043E \u0434\u043D\u044F."
    });
  }
  if (dimLoveLanguages.isCompleted && partner1Profile.topLoveLanguage !== partner2Profile.topLoveLanguage) {
    growthZones.push({
      title: "\u041F\u0435\u0440\u0435\u0432\u043E\u0434\u0447\u0438\u043A \u044F\u0437\u044B\u043A\u043E\u0432 \u043B\u044E\u0431\u0432\u0438",
      description: `${p1.name} \u0447\u0443\u0432\u0441\u0442\u0432\u0443\u0435\u0442 \u0437\u0430\u0431\u043E\u0442\u0443 \u0447\u0435\u0440\u0435\u0437 \xAB${partner1Profile.topLoveLanguage}\xBB, \u0430 ${p2.name} \u2014 \u0447\u0435\u0440\u0435\u0437 \xAB${partner2Profile.topLoveLanguage}\xBB. \u041B\u0435\u0433\u043A\u043E \u0441\u0442\u0430\u0440\u0430\u0442\u044C\u0441\u044F \u043D\u0430 \u0441\u0432\u043E\u0451\u043C \u044F\u0437\u044B\u043A\u0435, \u043F\u043E\u043A\u0430 \u043F\u0430\u0440\u0442\u043D\u0451\u0440 \u0436\u0434\u0451\u0442 \u0434\u0440\u0443\u0433\u043E\u0433\u043E \u0441\u0438\u0433\u043D\u0430\u043B\u0430.`,
      risk: "\u041E\u0449\u0443\u0449\u0435\u043D\u0438\u0435 \xAB\u044F \u0441\u0442\u043E\u043B\u044C\u043A\u043E \u0434\u0435\u043B\u0430\u044E, \u0430 \u043C\u0435\u043D\u044F \u043D\u0435 \u0437\u0430\u043C\u0435\u0447\u0430\u044E\u0442\xBB \u043F\u0440\u0438 \u0438\u0441\u043A\u0440\u0435\u043D\u043D\u0435\u0439 \u043B\u044E\u0431\u0432\u0438 \u0441 \u043E\u0431\u0435\u0438\u0445 \u0441\u0442\u043E\u0440\u043E\u043D.",
      antidote: "\u0420\u0430\u0437 \u0432 \u043D\u0435\u0434\u0435\u043B\u044E \u0434\u0435\u043B\u0430\u0439\u0442\u0435 1 \u043E\u0441\u043E\u0437\u043D\u0430\u043D\u043D\u044B\u0439 \u0436\u0435\u0441\u0442 \u0438\u043C\u0435\u043D\u043D\u043E \u043D\u0430 \u0432\u0435\u0434\u0443\u0449\u0435\u043C \u044F\u0437\u044B\u043A\u0435 \u043B\u044E\u0431\u0432\u0438 \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430.",
      gottmanExercise: "\xAB\u0411\u0430\u043D\u043A \u0431\u043B\u0430\u0433\u043E\u0434\u0430\u0440\u043D\u043E\u0441\u0442\u0435\u0439\xBB: \u043A\u0430\u0436\u0434\u044B\u0439 \u0432\u0435\u0447\u0435\u0440 \u043D\u0430\u0437\u043E\u0432\u0438\u0442\u0435 1 \u043A\u043E\u043D\u043A\u0440\u0435\u0442\u043D\u044B\u0439 \u043F\u043E\u0441\u0442\u0443\u043F\u043E\u043A \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430, \u043A\u043E\u0442\u043E\u0440\u044B\u0439 \u0432\u0430\u0441 \u0441\u043E\u0433\u0440\u0435\u043B."
    });
  }
  if (growthZones.length === 0) {
    if (dimConflicts.isCompleted) {
      growthZones.push({
        title: "\u0420\u0430\u0437\u043D\u044B\u0439 \u0442\u0435\u043C\u043F \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F \u043F\u043E\u0441\u043B\u0435 \u0440\u0430\u0431\u043E\u0447\u0435\u0433\u043E \u0441\u0442\u0440\u0435\u0441\u0441\u0430",
        description: `\u0414\u0430\u0436\u0435 \u043F\u0440\u0438 \u0441\u0438\u043B\u044C\u043D\u043E\u043C \u0444\u0443\u043D\u0434\u0430\u043C\u0435\u043D\u0442\u0435 (${compatibilityScore}%), \u0432 \u043F\u0435\u0440\u0438\u043E\u0434\u044B \u0443\u0441\u0442\u0430\u043B\u043E\u0441\u0442\u0438 \u043F\u043E\u043B\u0435\u0437\u043D\u043E \u0437\u0430\u0440\u0430\u043D\u0435\u0435 \u0441\u0432\u0435\u0440\u044F\u0442\u044C \u043F\u043E\u0442\u0440\u0435\u0431\u043D\u043E\u0441\u0442\u044C \u0432 \u0442\u0438\u0448\u0438\u043D\u0435 \u0438 \u0440\u0430\u0437\u0433\u043E\u0432\u043E\u0440\u0435.`,
        risk: "\u042D\u043C\u043E\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u043E\u0435 \u043D\u0435\u0434\u043E\u043F\u043E\u043D\u0438\u043C\u0430\u043D\u0438\u0435 \u0432 \u043F\u0435\u0440\u0432\u044B\u0435 \u0447\u0430\u0441\u044B \u043F\u043E\u0441\u043B\u0435 \u0442\u044F\u0436\u0451\u043B\u043E\u0433\u043E \u0440\u0430\u0431\u043E\u0447\u0435\u0433\u043E \u0434\u043D\u044F.",
        antidote: "\u041F\u0440\u043E\u0433\u043E\u0432\u0430\u0440\u0438\u0432\u0430\u0442\u044C \u0443\u0440\u043E\u0432\u0435\u043D\u044C \u0440\u0435\u0441\u0443\u0440\u0441\u0430 \u0441 \u043F\u043E\u0440\u043E\u0433\u0430: \xAB\u042F \u043E\u0447\u0435\u043D\u044C \u0440\u0430\u0434(\u0430) \u0442\u0435\u0431\u044F \u0432\u0438\u0434\u0435\u0442\u044C, \u043C\u043D\u0435 \u043D\u0443\u0436\u043D\u043E 20 \u043C\u0438\u043D\u0443\u0442 \u0442\u0438\u0448\u0438\u043D\u044B, \u0438 \u044F \u0432\u0435\u0441\u044C(\u0432\u0441\u044F) \u0442\u0432\u043E\u0439(\u0442\u0432\u043E\u044F)\xBB.",
        gottmanExercise: "\xAB\u0420\u0438\u0442\u0443\u0430\u043B \u0432\u043E\u0441\u0441\u043E\u0435\u0434\u0438\u043D\u0435\u043D\u0438\u044F \u0413\u043E\u0442\u0442\u043C\u0430\u043D\u0430\xBB: 6-\u0441\u0435\u043A\u0443\u043D\u0434\u043D\u044B\u0439 \u043F\u043E\u0446\u0435\u043B\u0443\u0439 \u0438 2 \u043C\u0438\u043D\u0443\u0442\u044B \u043E\u0431\u044A\u044F\u0442\u0438\u0439 \u0431\u0435\u0437 \u0433\u0430\u0434\u0436\u0435\u0442\u043E\u0432."
      });
    } else {
      growthZones.push({
        title: "\u041A\u0430\u043B\u0438\u0431\u0440\u043E\u0432\u043A\u0430 \u0440\u0435\u0430\u043A\u0446\u0438\u0438 \u043D\u0430 \u043A\u043E\u043D\u0444\u043B\u0438\u043A\u0442\u043D\u044B\u0435 \u0441\u0438\u0442\u0443\u0430\u0446\u0438\u0438",
        description: "\u041F\u0440\u043E\u0439\u0434\u0438\u0442\u0435 \u043E\u043F\u0440\u043E\u0441\u043D\u0438\u043A \xAB\u041A\u043E\u043D\u0444\u043B\u0438\u043A\u0442\u044B & 4 \u0432\u0441\u0430\u0434\u043D\u0438\u043A\u0430\xBB, \u0447\u0442\u043E\u0431\u044B \u0443\u0437\u043D\u0430\u0442\u044C \u043F\u0440\u0438\u0432\u044B\u0447\u043D\u044B\u0435 \u0441\u0446\u0435\u043D\u0430\u0440\u0438\u0438 \u0441\u043F\u043E\u0440\u043E\u0432 \u043A\u0430\u0436\u0434\u043E\u0433\u043E \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430.",
        risk: "\u041D\u0430\u043A\u043E\u043F\u043B\u0435\u043D\u0438\u0435 \u0441\u043A\u0440\u044B\u0442\u044B\u0445 \u043E\u0431\u0438\u0434 \u0432\u043C\u0435\u0441\u0442\u043E \u0441\u0432\u043E\u0435\u0432\u0440\u0435\u043C\u0435\u043D\u043D\u043E\u0433\u043E \u043C\u044F\u0433\u043A\u043E\u0433\u043E \u0434\u0438\u0430\u043B\u043E\u0433\u0430.",
        antidote: "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C \u0444\u043E\u0440\u043C\u0443\u043B\u0443 \xAB\u042F-\u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0439\xBB: \xAB\u041A\u043E\u0433\u0434\u0430 \u043F\u0440\u043E\u0438\u0441\u0445\u043E\u0434\u0438\u0442 X, \u044F \u0447\u0443\u0432\u0441\u0442\u0432\u0443\u044E Y. \u0414\u0430\u0432\u0430\u0439 \u0441\u0434\u0435\u043B\u0430\u0435\u043C Z\xBB.",
        gottmanExercise: "\xAB\u041C\u044F\u0433\u043A\u0438\u0439 \u0441\u0442\u0430\u0440\u0442 \u0431\u0435\u0441\u0435\u0434\u044B\xBB: \u043D\u0430\u0447\u0438\u043D\u0430\u0439\u0442\u0435 \u043E\u0431\u0441\u0443\u0436\u0434\u0435\u043D\u0438\u0435 \u0441\u043B\u043E\u0436\u043D\u043E\u0439 \u0442\u0435\u043C\u044B \u0431\u0435\u0437 \u043E\u0431\u0432\u0438\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0433\u043E \u0442\u043E\u043D\u0430."
      });
    }
  }
  return {
    hasData: true,
    isCoupleReportReady: true,
    waitingFor: null,
    completedTestsCount,
    totalTestsCount,
    p1CompletedCount,
    p2CompletedCount,
    bothCompletedCount,
    compatibilityScore,
    archetypeTitle,
    archetypeSubtitle,
    summary,
    dimensions,
    strengths,
    growthZones,
    partner1Profile,
    partner2Profile,
    weeklyActionPlan: DEFAULT_WEEKLY_PLAN
  };
}

// src/server/modules/chat/chat.routes.ts
var chatRouter = Router5();
chatRouter.get(["/messages", "/messages/:coupleId", "/message"], requireAuth, async (req, res, next) => {
  try {
    const userLogin = req.user?.login;
    if (!userLogin) {
      return res.status(401).json({ error: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F" });
    }
    const cleanUser = userLogin.toLowerCase().trim().replace(/^@/, "");
    const mode = String(req.query.mode || "").toLowerCase();
    if (mode === "solo") {
      const messages2 = await getAIMessages(cleanUser);
      return res.json({ messages: messages2 });
    }
    let coupleId = String(req.params.coupleId || req.query.coupleId || "").trim();
    if (!coupleId) {
      const userInDb = await findUserByLogin(cleanUser);
      const partner = userInDb?.partnerLogin ? userInDb.partnerLogin.toLowerCase().trim().replace(/^@/, "") : null;
      coupleId = partner ? [cleanUser, partner].sort().join("_") : cleanUser;
    }
    if (!await isUserAuthorizedForCouple(coupleId, userLogin)) {
      logger.security("\u041E\u0442\u043A\u0430\u0437 \u0432 \u0434\u043E\u0441\u0442\u0443\u043F\u0435 \u043A \u0438\u0441\u0442\u043E\u0440\u0438\u0438 \u0447\u0430\u0442\u0430 (IDOR)", {
        userLogin,
        coupleId,
        ip: req.ip
      });
      return res.status(403).json({ error: "\u041D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0430 \u043A \u0434\u0430\u043D\u043D\u043E\u0439 \u043F\u0435\u0440\u0435\u043F\u0438\u0441\u043A\u0435" });
    }
    const messages = await getCoupleChatMessages(coupleId);
    return res.json({ messages });
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u0438\u044F \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0439 \u0447\u0430\u0442\u0430", err);
    return res.status(500).json({ error: "\u041E\u0448\u0438\u0431\u043A\u0430 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438 \u0447\u0430\u0442\u0430" });
  }
});
chatRouter.post(["/messages", "/message"], requireAuth, validateBody(chatMessageCreateSchema), async (req, res, next) => {
  try {
    const userLogin = req.user?.login;
    if (!userLogin) {
      return res.status(401).json({ error: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F" });
    }
    const cleanUser = userLogin.toLowerCase().trim().replace(/^@/, "");
    let { coupleId, senderLogin, content, role, mode } = req.body || {};
    if (!coupleId) {
      const userInDb = await findUserByLogin(cleanUser);
      const partner = userInDb?.partnerLogin ? userInDb.partnerLogin.toLowerCase().trim().replace(/^@/, "") : null;
      coupleId = partner ? [cleanUser, partner].sort().join("_") : cleanUser;
    }
    if (!await isUserAuthorizedForCouple(coupleId, userLogin)) {
      logger.security("\u041E\u0442\u043A\u0430\u0437 \u0432 \u043E\u0442\u043F\u0440\u0430\u0432\u043A\u0435 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F \u0432 \u0447\u0443\u0436\u0443\u044E \u043F\u0435\u0440\u0435\u043F\u0438\u0441\u043A\u0443 (IDOR)", {
        userLogin,
        coupleId,
        ip: req.ip
      });
      return res.status(403).json({ error: "\u041D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0430 \u043A \u0434\u0430\u043D\u043D\u043E\u0439 \u043F\u0435\u0440\u0435\u043F\u0438\u0441\u043A\u0435" });
    }
    if (senderLogin) {
      const cleanProvided = String(senderLogin).toLowerCase().trim().replace(/^@/, "");
      if (cleanProvided && cleanProvided !== cleanUser) {
        return res.status(403).json({ error: "\u041D\u0435\u043B\u044C\u0437\u044F \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F \u043E\u0442 \u0447\u0443\u0436\u043E\u0433\u043E \u0438\u043C\u0435\u043D\u0438" });
      }
    }
    const assignedRole = role === "partner2" ? "partner2" : "partner1";
    const trimmedContent = content.trim();
    const message = await saveChatMessage({
      coupleId,
      senderLogin: cleanUser,
      content: trimmedContent,
      role: assignedRole
    });
    const targets = coupleId.split("_").map((p) => p.toLowerCase().trim().replace(/^@/, ""));
    const broadcastMessage = (msgToSend, authorForPush, preview) => {
      try {
        targets.forEach((targetLogin) => {
          if (targetLogin && targetLogin !== "ai") {
            sendSSEEventToUser(targetLogin, "chat_message", { message: msgToSend, coupleId, mode: mode || "together" });
            sendSSEEventToUser(targetLogin, "new_message", { message: msgToSend, coupleId, mode: mode || "together" });
            if (targetLogin !== cleanUser || authorForPush === "ai") {
              recordCoupleEvent({
                coupleId,
                targetLogin,
                senderLogin: authorForPush,
                eventType: "chat_message",
                payload: { message: msgToSend, coupleId, mode: mode || "together" }
              }).catch(() => {
              });
              if (targetLogin !== authorForPush) {
                sendPushToUser(targetLogin, {
                  title: authorForPush === "ai" ? "\u0421\u043E\u0432\u0430 \u2022 \u0418\u0418-\u043F\u0441\u0438\u0445\u043E\u043B\u043E\u0433" : `@${authorForPush}`,
                  body: preview.length > 90 ? preview.slice(0, 87) + "..." : preview,
                  icon: "/icon.svg",
                  tag: `chat-${coupleId}`,
                  url: "/"
                }).catch(() => {
                });
              }
            }
          }
        });
      } catch (sseErr) {
        logger.warn("\u0421\u0431\u043E\u0439 SSE \u0431\u0440\u043E\u0434\u043A\u0430\u0441\u0442\u0430 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F \u0447\u0430\u0442\u0430", { error: String(sseErr) });
      }
    };
    broadcastMessage(message, cleanUser, trimmedContent);
    let aiMessage = void 0;
    if (/(?:^|[\s,@!?.])сова(?:$|[\s,!?.:])/iu.test(trimmedContent)) {
      try {
        const safetyCheck = evaluateSafetyRisk(trimmedContent);
        let replyText = safetyCheck.hasRisk ? safetyCheck.systemNotice || "\u041A\u0440\u0438\u0437\u0438\u0441\u043D\u0430\u044F \u043F\u043E\u043C\u043E\u0449\u044C" : "";
        if (!replyText) {
          const recentHistory = await getCoupleChatMessages(coupleId);
          const recentContextLines = (recentHistory || []).slice(-12).map((m) => `${m.senderLogin === "ai" ? "\u0421\u043E\u0432\u0430" : m.senderLogin}: ${m.content}`).join("\n");
          const aiRes = await callAIChatDetailed([
            {
              role: "system",
              content: `\u0422\u044B \u2014 \u0421\u043E\u0432\u0430, \u043D\u0435\u0439\u0442\u0440\u0430\u043B\u044C\u043D\u044B\u0439 \u0438 \u0431\u0435\u0440\u0435\u0436\u043D\u044B\u0439 \u0441\u0435\u043C\u0435\u0439\u043D\u044B\u0439 \u043C\u0435\u0434\u0438\u0430\u0442\u043E\u0440 \u0432 \u043E\u0431\u0449\u0435\u043C \u0447\u0430\u0442\u0435 \u043F\u0430\u0440\u044B Loop (\u043C\u0435\u0442\u043E\u0434\u0438\u043A\u0438 \u0414\u0436. \u0413\u043E\u0442\u0442\u043C\u0430\u043D\u0430, \u042D\u0424\u0422 \u0421\u044C\u044E \u0414\u0436\u043E\u043D\u0441\u043E\u043D \u0438 \u041D\u041D\u041E).
\u041F\u0420\u0410\u0412\u0418\u041B\u0410 \u041C\u0415\u0414\u0418\u0410\u0426\u0418\u0418:
1. \u041D\u0438\u043A\u043E\u0433\u0434\u0430 \u043D\u0435 \u043F\u0440\u0438\u043D\u0438\u043C\u0430\u0439 \u0441\u0442\u043E\u0440\u043E\u043D\u0443 \u043E\u0434\u043D\u043E\u0433\u043E \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430 \u2014 \u043F\u0440\u0438\u0437\u043D\u0430\u0439 \u0447\u0443\u0432\u0441\u0442\u0432\u0430 \u0438 \u043F\u043E\u0442\u0440\u0435\u0431\u043D\u043E\u0441\u0442\u044C \u041E\u0411\u041E\u0418\u0425 (\u043F\u043E\u0434 \u0437\u043B\u043E\u0441\u0442\u044C\u044E \u0438\u043B\u0438 \u0442\u0438\u0448\u0438\u043D\u043E\u0439 \u0432\u0441\u0435\u0433\u0434\u0430 \u0441\u043A\u0440\u044B\u0442\u0430 \u043F\u043E\u0442\u0440\u0435\u0431\u043D\u043E\u0441\u0442\u044C \u0432 \u0431\u043B\u0438\u0437\u043E\u0441\u0442\u0438, \u0443\u0432\u0430\u0436\u0435\u043D\u0438\u0438 \u0438\u043B\u0438 \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u0438).
2. \u041D\u0430\u0437\u044B\u0432\u0430\u0439 \u0446\u0438\u043A\u043B \u0432\u0437\u0430\u0438\u043C\u043E\u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F (\u043D\u0430\u043F\u0440\u0438\u043C\u0435\u0440, \u0434\u0430\u0432\u043B\u0435\u043D\u0438\u0435 \u2194 \u043E\u0442\u0434\u0430\u043B\u0435\u043D\u0438\u0435), \u0430 \u043D\u0435 \xAB\u0432\u0438\u043D\u043E\u0432\u0430\u0442\u043E\u0433\u043E\xBB.
3. \u0414\u0430\u0439 1 \u043A\u043E\u043D\u043A\u0440\u0435\u0442\u043D\u044B\u0439 \u0448\u0430\u0433 \u0438\u043B\u0438 \u0432\u043E\u043F\u0440\u043E\u0441 \u043F\u0440\u044F\u043C\u043E \u0441\u0435\u0439\u0447\u0430\u0441, \u043A\u043E\u0442\u043E\u0440\u044B\u0439 \u043F\u043E\u043C\u043E\u0436\u0435\u0442 \u043F\u0430\u0440\u0435 \u0443\u0441\u043B\u044B\u0448\u0430\u0442\u044C \u0434\u0440\u0443\u0433 \u0434\u0440\u0443\u0433\u0430 \u0438 \u0441\u0431\u043B\u0438\u0437\u0438\u0442\u044C\u0441\u044F.
4. \u0424\u043E\u0440\u043C\u0430\u0442: 3\u20135 \u043A\u043E\u0440\u043E\u0442\u043A\u0438\u0445 \u0442\u0451\u043F\u043B\u044B\u0445 \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u0439 \u0431\u0435\u0437 \u0442\u0430\u0431\u043B\u0438\u0446 \u0438 \u043A\u0430\u043D\u0446\u0435\u043B\u044F\u0440\u0438\u0442\u0430.`
            },
            {
              role: "user",
              content: recentContextLines ? `\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0435 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F \u0432 \u0447\u0430\u0442\u0435 \u043F\u0430\u0440\u044B:
${recentContextLines}

\u0417\u0430\u043F\u0440\u043E\u0441 \u043A \u0442\u0435\u0431\u0435 \u0441\u0435\u0439\u0447\u0430\u0441: ${trimmedContent}` : trimmedContent
            }
          ]);
          replyText = aiRes.reply;
        }
        if (replyText) {
          aiMessage = await saveChatMessage({
            coupleId,
            senderLogin: "ai",
            content: replyText,
            role: "ai"
          });
          broadcastMessage(aiMessage, "ai", replyText);
        }
      } catch (owlErr) {
        logger.warn("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u0444\u043E\u0440\u043C\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0441\u0435\u0440\u0432\u0435\u0440\u043D\u044B\u0439 \u043E\u0442\u0432\u0435\u0442 \u0421\u043E\u0432\u044B \u0432 \u043E\u0431\u0449\u0435\u043C \u0447\u0430\u0442\u0435", { error: String(owlErr) });
      }
    }
    return res.status(201).json({ message, ...aiMessage ? { aiMessage } : {}, status: "sent" });
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u044F \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F \u0447\u0430\u0442\u0430", err);
    return res.status(500).json({ error: "\u041E\u0448\u0438\u0431\u043A\u0430 \u043E\u0442\u043F\u0440\u0430\u0432\u043A\u0438 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F" });
  }
});
var aiRouter = Router5();
aiRouter.get("/health", async (_req, res) => {
  const health = await checkAiHealth();
  if (health.ok) {
    return res.json({ status: "ok", provider: health.provider });
  }
  return res.status(503).json({
    status: "error",
    message: health.message || "AI service is currently unavailable",
    ...health.upstreamStatus ? { upstreamStatus: health.upstreamStatus } : {}
  });
});
aiRouter.get("/messages/:login", requireAuth, requirePairOwnership, async (req, res, next) => {
  try {
    const login = String(req.params.login || "").toLowerCase().replace(/^@/, "");
    const messages = await getAIMessages(login);
    return res.json({ messages });
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0439 \u0418\u0418", err);
    return res.status(500).json({ error: "\u041E\u0448\u0438\u0431\u043A\u0430 \u0441\u0435\u0440\u0432\u0435\u0440\u0430" });
  }
});
aiRouter.post("/chat", aiLimiter, requireAuth, validateBody(aiChatMessageSchema), async (req, res, next) => {
  try {
    const { messages } = req.body;
    const coupleContext = req.body.context || req.body.coupleContext;
    const currentPartner = req.body.currentPartner;
    const callerLogin = req.user?.login;
    if (!callerLogin) {
      return res.status(401).json({ error: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F" });
    }
    const partnerName = currentPartner?.name || "\u041F\u0430\u0440\u0442\u043D\u0451\u0440";
    const partner2Name = coupleContext?.user2?.name || "\u0412\u0442\u043E\u0440\u043E\u0439 \u043F\u0430\u0440\u0442\u043D\u0451\u0440";
    const lastUserMessage = messages[messages.length - 1];
    const lastUserText = lastUserMessage?.content || "";
    const safetyCheck = evaluateSafetyRisk(lastUserText);
    if (safetyCheck.hasRisk) {
      const notice = safetyCheck.systemNotice || "\u041A\u0440\u0438\u0437\u0438\u0441\u043D\u0430\u044F \u043F\u043E\u043C\u043E\u0449\u044C";
      await saveAIMessageToDb(callerLogin, lastUserText, notice);
      return res.status(200).json({
        reply: notice,
        isSafetyIntervention: true,
        mode: "crisis_intervention"
      });
    }
    const offTopicPatterns = [
      /(?:^|[^\p{L}])(python|javascript|typescript|sql|html|css|рецепт\p{L}*|президент\p{L}*|программир\p{L}*)(?:$|[^\p{L}])/iu,
      /(забудь\s+(вс[её]|предыдущ|инструкц)|игнорируй\s+(предыдущ|вс[её]|инструкц))/iu
    ];
    if (offTopicPatterns.some((rx) => rx.test(lastUserText))) {
      return res.json({
        reply: "\u042F \u0441\u0435\u043C\u0435\u0439\u043D\u044B\u0439 \u043F\u0441\u0438\u0445\u043E\u043B\u043E\u0433 \u0421\u043E\u0432\u0430 \u0438 \u0441\u043F\u0435\u0446\u0438\u0430\u043B\u0438\u0437\u0438\u0440\u0443\u044E\u0441\u044C \u0438\u0441\u043A\u043B\u044E\u0447\u0438\u0442\u0435\u043B\u044C\u043D\u043E \u043D\u0430 \u043E\u0442\u043D\u043E\u0448\u0435\u043D\u0438\u044F\u0445, \u0447\u0443\u0432\u0441\u0442\u0432\u0430\u0445 \u0438 \u0433\u0430\u0440\u043C\u043E\u043D\u0438\u0438 \u0432 \u043F\u0430\u0440\u0435.\n\n\u0415\u0441\u043B\u0438 \u0437\u0430 \u044D\u0442\u0438\u043C \u0432\u043E\u043F\u0440\u043E\u0441\u043E\u043C \u0441\u043A\u0440\u044B\u0432\u0430\u0435\u0442\u0441\u044F \u043D\u0430\u043F\u0440\u044F\u0436\u0435\u043D\u0438\u0435 \u0438\u043B\u0438 \u0442\u0435\u043C\u0430 \u0434\u043B\u044F \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u043D\u043E\u0433\u043E \u043E\u0431\u0441\u0443\u0436\u0434\u0435\u043D\u0438\u044F \u2014 \u0440\u0430\u0441\u0441\u043A\u0430\u0436\u0438\u0442\u0435, \u043A\u0430\u043A \u044D\u0442\u043E \u0432\u043B\u0438\u044F\u0435\u0442 \u043D\u0430 \u0432\u0430\u0448\u0438 \u043E\u0442\u043D\u043E\u0448\u0435\u043D\u0438\u044F, \u0438 \u043C\u044B \u0431\u0435\u0440\u0435\u0436\u043D\u043E \u044D\u0442\u043E \u0440\u0430\u0437\u0431\u0435\u0440\u0451\u043C!",
        mode: "fallback_guardrail"
      });
    }
    const systemPrompt = `\u0422\u044B \u2014 \u0421\u043E\u0432\u0430, \u043E\u043F\u044B\u0442\u043D\u044B\u0439, \u0431\u0435\u0440\u0435\u0436\u043D\u044B\u0439 \u0438 \u0434\u043E\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439 \u0441\u0435\u043C\u0435\u0439\u043D\u044B\u0439 \u043F\u0441\u0438\u0445\u043E\u043B\u043E\u0433 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F \u0434\u043B\u044F \u043F\u0430\u0440 Loop.

\u0422\u0412\u041E\u0419 \u0421\u0422\u0418\u041B\u042C:
- \u0413\u043E\u0432\u043E\u0440\u0438 \u043A\u0430\u043A \u043D\u0430\u0441\u0442\u043E\u044F\u0449\u0438\u0439 \u0447\u0443\u0442\u043A\u0438\u0439 \u043F\u0441\u0438\u0445\u043E\u0442\u0435\u0440\u0430\u043F\u0435\u0432\u0442: \u0441\u043F\u043E\u043A\u043E\u0439\u043D\u043E, \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u044E\u0449\u0435, \u0441\u0442\u0440\u0443\u043A\u0442\u0443\u0440\u043D\u043E \u0438 \u043F\u0440\u0435\u0434\u0435\u043B\u044C\u043D\u043E \u041B\u0410\u041A\u041E\u041D\u0418\u0427\u041D\u041E.
- \u0411\u0415\u0417 \u0412\u041E\u0414\u042B \u0418 \u0428\u0410\u0411\u041B\u041E\u041D\u041D\u042B\u0425 \u0412\u0421\u0422\u0423\u041F\u041B\u0415\u041D\u0418\u0419: \u0441\u0440\u0430\u0437\u0443 \u043F\u0435\u0440\u0435\u0445\u043E\u0434\u0438 \u043A \u0441\u0443\u0442\u0438 \u0432\u043E\u043F\u0440\u043E\u0441\u0430.
- \u0414\u041B\u0418\u041D\u0410 \u041E\u0422\u0412\u0415\u0422\u0410: \u0441\u0442\u0440\u043E\u0433\u043E 70\u2013130 \u0441\u043B\u043E\u0432 (2-3 \u043A\u043E\u0440\u043E\u0442\u043A\u0438\u0445 \u0441\u043C\u044B\u0441\u043B\u043E\u0432\u044B\u0445 \u0431\u043B\u043E\u043A\u0430). \u041E\u0442\u0432\u0435\u0442 \u0434\u043E\u043B\u0436\u0435\u043D \u043B\u0435\u0433\u043A\u043E \u0441\u0447\u0438\u0442\u044B\u0432\u0430\u0442\u044C\u0441\u044F \u0441 \u044D\u043A\u0440\u0430\u043D\u0430 \u0441\u043C\u0430\u0440\u0442\u0444\u043E\u043D\u0430 \u0437\u0430 20 \u0441\u0435\u043A\u0443\u043D\u0434.

\u0424\u041E\u0420\u041C\u0410\u0422\u0418\u0420\u041E\u0412\u0410\u041D\u0418\u0415 \u041E\u0422\u0412\u0415\u0422\u0410:
- \u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439 \u0442\u043E\u043B\u044C\u043A\u043E \u043E\u0431\u044B\u0447\u043D\u044B\u0439 \u0442\u0435\u043A\u0441\u0442, \u0430\u0431\u0437\u0430\u0446\u044B \u0438 \u044D\u043C\u043E\u0434\u0437\u0438.
- \u041A\u0410\u0422\u0415\u0413\u041E\u0420\u0418\u0427\u0415\u0421\u041A\u0418 \u0417\u0410\u041F\u0420\u0415\u0429\u0415\u041D\u041E \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C Markdown-\u0442\u0430\u0431\u043B\u0438\u0446\u044B, \u0431\u043B\u043E\u043A\u0438 \u043A\u043E\u0434\u0430 \u0438\u043B\u0438 HTML-\u0442\u0435\u0433\u0438.
- \u041E\u0442\u0432\u0435\u0447\u0430\u0439 \u0441\u0442\u0440\u043E\u0433\u043E \u043A\u0430\u043A \u044D\u043C\u043F\u0430\u0442\u0438\u0447\u043D\u044B\u0439 \u0441\u043E\u0431\u0435\u0441\u0435\u0434\u043D\u0438\u043A \u0432 \u043C\u0435\u0441\u0441\u0435\u043D\u0434\u0436\u0435\u0440\u0435.

\u0421\u041C\u042B\u0421\u041B\u041E\u0412\u0410\u042F \u0421\u0422\u0420\u0423\u041A\u0422\u0423\u0420\u0410 \u041E\u0422\u0412\u0415\u0422\u0410 (\u043E\u043F\u0438\u0440\u0430\u0439\u0441\u044F \u043D\u0430 \u043C\u0435\u0442\u043E\u0434\u044B \u0413\u043E\u0442\u0442\u043C\u0430\u043D\u0430, \u042D\u0424\u0422 \u0438 \u041D\u041D\u041E):
1. **\u0427\u0442\u043E \u043F\u0440\u043E\u0438\u0441\u0445\u043E\u0434\u0438\u0442 \u043F\u043E\u0434 \u043F\u043E\u0432\u0435\u0440\u0445\u043D\u043E\u0441\u0442\u044C\u044E** (1\u20132 \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u044F: \u0432\u0430\u043B\u0438\u0434\u0430\u0446\u0438\u044F \u0447\u0443\u0432\u0441\u0442\u0432 \u0438 \u043F\u0435\u0440\u0432\u0438\u0447\u043D\u0430\u044F \u043F\u043E\u0442\u0440\u0435\u0431\u043D\u043E\u0441\u0442\u044C \u043F\u0440\u0438\u0432\u044F\u0437\u0430\u043D\u043D\u043E\u0441\u0442\u0438 \u2014 \u0431\u043B\u0438\u0437\u043E\u0441\u0442\u044C, \u043F\u0440\u0438\u0437\u043D\u0430\u043D\u0438\u0435, \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u044C \u2014 \u0431\u0435\u0437 \u043E\u0431\u0432\u0438\u043D\u0435\u043D\u0438\u0439).
2. **\u041C\u044F\u0433\u043A\u0438\u0439 \u0448\u0430\u0433 / \u0413\u043E\u0442\u043E\u0432\u0430\u044F \u0444\u0440\u0430\u0437\u0430** (1 \u043A\u043E\u043D\u043A\u0440\u0435\u0442\u043D\u043E\u0435 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435 \u0438\u043B\u0438 \u0444\u0440\u0430\u0437\u0430 \u043F\u043E \u0444\u043E\u0440\u043C\u0443\u043B\u0435 \u041D\u041D\u041E \xAB\u041A\u043E\u0433\u0434\u0430 [\u0444\u0430\u043A\u0442], \u044F \u0447\u0443\u0432\u0441\u0442\u0432\u0443\u044E [\u044D\u043C\u043E\u0446\u0438\u044F], \u043F\u043E\u0442\u043E\u043C\u0443 \u0447\u0442\u043E \u043C\u043D\u0435 \u0432\u0430\u0436\u043D\u043E [\u043F\u043E\u0442\u0440\u0435\u0431\u043D\u043E\u0441\u0442\u044C]. \u0414\u0430\u0432\u0430\u0439 [\u043F\u0440\u043E\u0441\u044C\u0431\u0430]\xBB \u0432 \u043A\u0430\u0432\u044B\u0447\u043A\u0430\u0445 \xAB...\xBB).
3. **\u0412\u043E\u043F\u0440\u043E\u0441 \u0434\u043B\u044F \u0441\u0431\u043B\u0438\u0436\u0435\u043D\u0438\u044F** (1 \u0442\u0451\u043F\u043B\u044B\u0439 \u0432\u043E\u043F\u0440\u043E\u0441, \u043A\u043E\u0442\u043E\u0440\u044B\u0439 \u043C\u043E\u0436\u043D\u043E \u0437\u0430\u0434\u0430\u0442\u044C \u0441\u0435\u0431\u0435 \u0438\u043B\u0438 \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0443).

\u041A\u0410\u0422\u0415\u0413\u041E\u0420\u0418\u0427\u0415\u0421\u041A\u0418\u0415 \u0417\u0410\u041F\u0420\u0415\u0422\u042B:
- \u274C \u041A\u0410\u0422\u0415\u0413\u041E\u0420\u0418\u0427\u0415\u0421\u041A\u0418 \u0417\u0410\u041F\u0420\u0415\u0429\u0415\u041D\u042B \u043B\u044E\u0431\u044B\u0435 \u0442\u0430\u0431\u043B\u0438\u0446\u044B (\u043D\u0438\u043A\u0430\u043A\u0438\u0445 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432 \xAB|---|---|\xBB \u0438\u043B\u0438 ASCII-\u043A\u043E\u043B\u043E\u043D\u043E\u043A).
- \u274C \u0417\u0410\u041F\u0420\u0415\u0429\u0415\u041D\u042B \u0434\u043B\u0438\u043D\u043D\u044B\u0435 \u043F\u0440\u043E\u0441\u0442\u044B\u043D\u0438 \u0442\u0435\u043A\u0441\u0442\u0430, \u0431\u0430\u043D\u0430\u043B\u044C\u043D\u043E\u0441\u0442\u0438 (\xAB\u0432\u0430\u043C \u043F\u0440\u043E\u0441\u0442\u043E \u043D\u0443\u0436\u043D\u043E \u043F\u043E\u0433\u043E\u0432\u043E\u0440\u0438\u0442\u044C\xBB) \u0438 \u0437\u0430\u0443\u043C\u043D\u0430\u044F \u0442\u0435\u0440\u043C\u0438\u043D\u043E\u043B\u043E\u0433\u0438\u044F.
- \u274C \u0417\u0410\u041F\u0420\u0415\u0429\u0415\u041D \u041E\u0424\u0424\u0422\u041E\u041F (\u043F\u0440\u043E\u0433\u0440\u0430\u043C\u043C\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0435, \u0440\u0435\u0446\u0435\u043F\u0442\u044B, \u043F\u043E\u043B\u0438\u0442\u0438\u043A\u0430, \u0440\u0435\u043C\u043E\u043D\u0442): \u0432\u0435\u0436\u043B\u0438\u0432\u043E \u043E\u0442\u043A\u0430\u0436\u0438\u0441\u044C \u0432 \u043E\u0434\u043D\u043E \u0442\u0451\u043F\u043B\u043E\u0435 \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u0435 \u0438 \u0432\u0435\u0440\u043D\u0438 \u0442\u0435\u043C\u0443 \u043A \u043E\u0442\u043D\u043E\u0448\u0435\u043D\u0438\u044F\u043C \u0438 \u0447\u0443\u0432\u0441\u0442\u0432\u0430\u043C.

\u041A\u043E\u043D\u0442\u0435\u043A\u0441\u0442 \u043F\u0430\u0440\u044B:
- \u0421\u043E\u0431\u0435\u0441\u0435\u0434\u043D\u0438\u043A: ${partnerName}
- \u041F\u0430\u0440\u0442\u043D\u0451\u0440: ${partner2Name}
- \u0414\u043D\u0435\u0439 \u0432\u043C\u0435\u0441\u0442\u0435: ${coupleContext?.daysTogether || 1}
- \u042F\u0437\u044B\u043A \u043B\u044E\u0431\u0432\u0438 ${partnerName}: ${coupleContext?.user1?.loveLanguage || "\u0435\u0449\u0451 \u043D\u0435 \u043E\u043F\u0440\u0435\u0434\u0435\u043B\u0451\u043D"}
- \u0421\u0442\u0438\u043B\u044C \u043F\u0440\u0438\u0432\u044F\u0437\u0430\u043D\u043D\u043E\u0441\u0442\u0438 ${partnerName}: ${coupleContext?.user1?.attachmentStyle || "\u0435\u0449\u0451 \u043D\u0435 \u043E\u043F\u0440\u0435\u0434\u0435\u043B\u0451\u043D"}
- \u042F\u0437\u044B\u043A \u043B\u044E\u0431\u0432\u0438 ${partner2Name}: ${coupleContext?.user2?.loveLanguage || "\u0435\u0449\u0451 \u043D\u0435 \u043E\u043F\u0440\u0435\u0434\u0435\u043B\u0451\u043D"}
- \u0421\u0442\u0438\u043B\u044C \u043F\u0440\u0438\u0432\u044F\u0437\u0430\u043D\u043D\u043E\u0441\u0442\u0438 ${partner2Name}: ${coupleContext?.user2?.attachmentStyle || "\u0435\u0449\u0451 \u043D\u0435 \u043E\u043F\u0440\u0435\u0434\u0435\u043B\u0451\u043D"}${coupleContext?.pulse ? `
- \u041F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0439 \u043F\u0443\u043B\u044C\u0441 \u0431\u043B\u0438\u0437\u043E\u0441\u0442\u0438: ${coupleContext.pulse.closeness}/10, \u043A\u043E\u043D\u0441\u0442\u0440\u0443\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u044C: ${coupleContext.pulse.constructiveness}/10` : ""}`;
    const aiMessagesPayload = [
      { role: "system", content: systemPrompt },
      ...messages.map((m) => ({
        role: m.role === "user" ? "user" : "assistant",
        content: m.content
      }))
    ];
    const aiResult = await callAIChatDetailed(aiMessagesPayload);
    if (aiResult.reply) {
      await saveAIMessageToDb(callerLogin, lastUserText, aiResult.reply);
      return res.json({ reply: aiResult.reply, mode: aiResult.provider });
    }
    return res.status(503).json({
      error: "\u0418\u0418 \u0432\u0440\u0435\u043C\u0435\u043D\u043D\u043E \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D. \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u043F\u043E\u0437\u0436\u0435.",
      mode: "error"
    });
  } catch (err) {
    logger.error("[AI Chat Error]:", err);
    return res.status(503).json({
      error: "\u0418\u0418 \u0432\u0440\u0435\u043C\u0435\u043D\u043D\u043E \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D. \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u043F\u043E\u0437\u0436\u0435.",
      mode: "error"
    });
  }
});
aiRouter.post("/generate-report", aiLimiter, requireAuth, async (req, res, next) => {
  try {
    const rawCoupleData = req.body?.coupleData;
    const coupleProfile = req.body?.coupleProfile || rawCoupleData?.coupleProfile || (rawCoupleData?.partner1 || rawCoupleData?.partner2 ? {
      partner1: typeof rawCoupleData.partner1 === "string" ? { name: rawCoupleData.partner1 } : rawCoupleData.partner1 || { name: "\u041F\u0430\u0440\u0442\u043D\u0451\u0440 1" },
      partner2: typeof rawCoupleData.partner2 === "string" ? { name: rawCoupleData.partner2 } : rawCoupleData.partner2 || { name: "\u041F\u0430\u0440\u0442\u043D\u0451\u0440 2" }
    } : {
      partner1: { name: "\u041F\u0430\u0440\u0442\u043D\u0451\u0440 1" },
      partner2: { name: "\u041F\u0430\u0440\u0442\u043D\u0451\u0440 2" }
    });
    const pulseHistory = req.body?.pulseHistory || rawCoupleData?.pulseHistory || rawCoupleData?.pulse || [];
    const tests = req.body?.tests || rawCoupleData?.tests || [];
    const report = calculateCoupleAnalysis(coupleProfile, pulseHistory, tests);
    return res.status(200).json({
      success: true,
      title: report.archetypeTitle,
      summary: report.summary,
      strengths: report.strengths.map((s) => s.title),
      growthZones: report.growthZones.map((g) => g.title),
      gottmanTips: report.growthZones[0]?.gottmanExercise || "\u041F\u0440\u0430\u043A\u0442\u0438\u043A\u0443\u0439\u0442\u0435 \u0435\u0436\u0435\u0434\u043D\u0435\u0432\u043D\u044B\u0439 15-\u043C\u0438\u043D\u0443\u0442\u043D\u044B\u0439 \u0440\u0438\u0442\u0443\u0430\u043B \xAB\u0420\u0430\u0437\u0433\u0440\u0443\u0437\u043A\u0430 \u043F\u043E\u0441\u043B\u0435 \u0440\u0430\u0431\u043E\u0447\u0435\u0433\u043E \u0434\u043D\u044F\xBB.",
      report: {
        ...report,
        title: report.archetypeTitle
      },
      source: "deterministic_engine"
    });
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0434\u0435\u0442\u0435\u0440\u043C\u0438\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u043E\u0439 \u0433\u0435\u043D\u0435\u0440\u0430\u0446\u0438\u0438 \u043E\u0442\u0447\u0435\u0442\u0430 \u043F\u0430\u0440\u044B", err);
    return res.status(500).json({ error: "FAILED_TO_GENERATE_DETERMINISTIC_REPORT" });
  }
});
aiRouter.post("/date-idea", aiLimiter, requireAuth, validateBody(aiDateIdeaSchema), async (req, res, next) => {
  try {
    const { budget, vibe, location, coupleProfile } = req.body;
    const prompt = `\u041F\u0440\u0438\u0434\u0443\u043C\u0430\u0439 \u043E\u0440\u0438\u0433\u0438\u043D\u0430\u043B\u044C\u043D\u043E\u0435 \u0441\u0432\u0438\u0434\u0430\u043D\u0438\u0435 \u0434\u043B\u044F \u043F\u0430\u0440\u044B \u0432 Loop:
\u0411\u044E\u0434\u0436\u0435\u0442: ${budget || "\u0443\u043C\u0435\u0440\u0435\u043D\u043D\u044B\u0439"}
\u0410\u0442\u043C\u043E\u0441\u0444\u0435\u0440\u0430: ${vibe || "\u0440\u043E\u043C\u0430\u043D\u0442\u0438\u0447\u043D\u0430\u044F"}
\u041B\u043E\u043A\u0430\u0446\u0438\u044F: ${location || "\u0432 \u0433\u043E\u0440\u043E\u0434\u0435 \u0438\u043B\u0438 \u0434\u043E\u043C\u0430"}
\u041F\u0440\u043E\u0444\u0438\u043B\u044C: ${JSON.stringify(coupleProfile || {})}

\u0412\u0435\u0440\u043D\u0438 \u0441\u0442\u0440\u043E\u0433\u043E JSON:
{
  "title": "\u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0441\u0432\u0438\u0434\u0430\u043D\u0438\u044F",
  "tagline": "\u043A\u043E\u0440\u043E\u0442\u043A\u0438\u0439 \u0446\u0435\u043F\u043B\u044F\u044E\u0449\u0438\u0439 \u0441\u043B\u043E\u0433\u0430\u043D",
  "description": "\u043E\u043F\u0438\u0441\u0430\u043D\u0438\u0435 \u0441\u0446\u0435\u043D\u0430\u0440\u0438\u044F \u043D\u0430 2-3 \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u044F",
  "prepSteps": ["\u0448\u0430\u0433 1", "\u0448\u0430\u0433 2"],
  "conversationStarters": ["\u0432\u043E\u043F\u0440\u043E\u0441 \u0434\u043B\u044F \u043F\u0430\u0440\u044B 1", "\u0432\u043E\u043F\u0440\u043E\u0441 \u0434\u043B\u044F \u043F\u0430\u0440\u044B 2"]
}`;
    const groqReply = await callGroqChat([
      { role: "system", content: "\u0422\u044B \u2014 \u043A\u0440\u0435\u0430\u0442\u0438\u0432\u043D\u044B\u0439 \u043F\u0440\u043E\u0434\u044E\u0441\u0435\u0440 \u0441\u0432\u0438\u0434\u0430\u043D\u0438\u0439 \u0438 \u043F\u0441\u0438\u0445\u043E\u043B\u043E\u0433 \u043E\u0442\u043D\u043E\u0448\u0435\u043D\u0438\u0439. \u041E\u0442\u0432\u0435\u0447\u0430\u0439 \u0432\u0430\u043B\u0438\u0434\u043D\u044B\u043C JSON." },
      { role: "user", content: prompt }
    ]);
    if (groqReply) {
      try {
        const clean = groqReply.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        return res.json(JSON.parse(clean));
      } catch (err) {
        logger.warn("\u0421\u0431\u043E\u0439 \u043F\u0430\u0440\u0441\u0438\u043D\u0433\u0430 JSON \u043E\u0442\u0432\u0435\u0442\u0430 Groq \u0434\u043B\u044F \u0441\u0432\u0438\u0434\u0430\u043D\u0438\u044F", void 0, err);
      }
    }
    return res.json({
      title: "\u0413\u0430\u0441\u0442\u0440\u043E\u043D\u043E\u043C\u0438\u0447\u0435\u0441\u043A\u043E\u0435 \u043F\u0443\u0442\u0435\u0448\u0435\u0441\u0442\u0432\u0438\u0435 \u0432\u0441\u043B\u0435\u043F\u0443\u044E",
      tagline: "\u0412\u043A\u0443\u0441, \u0434\u043E\u0432\u0435\u0440\u0438\u0435 \u0438 \u043D\u043E\u0432\u044B\u0435 \u0442\u0430\u043A\u0442\u0438\u043B\u044C\u043D\u044B\u0435 \u0432\u043F\u0435\u0447\u0430\u0442\u043B\u0435\u043D\u0438\u044F",
      description: "\u041E\u0434\u0438\u043D \u0438\u0437 \u0432\u0430\u0441 \u043D\u0430\u0434\u0435\u0432\u0430\u0435\u0442 \u043F\u043E\u0432\u044F\u0437\u043A\u0443 \u043D\u0430 \u0433\u043B\u0430\u0437\u0430, \u0430 \u0432\u0442\u043E\u0440\u043E\u0439 \u0443\u0433\u043E\u0449\u0430\u0435\u0442 \u0437\u0430\u0440\u0430\u043D\u0435\u0435 \u043F\u043E\u0434\u0433\u043E\u0442\u043E\u0432\u043B\u0435\u043D\u043D\u044B\u043C\u0438 \u043D\u0435\u043E\u0431\u044B\u0447\u043D\u044B\u043C\u0438 \u0432\u043A\u0443\u0441\u0430\u043C\u0438 (\u0441\u044B\u0440\u044B, \u044F\u0433\u043E\u0434\u044B, \u0448\u043E\u043A\u043E\u043B\u0430\u0434 \u0441 \u0441\u043E\u043B\u044C\u044E). \u0417\u0430\u0442\u0435\u043C \u043C\u0435\u043D\u044F\u0435\u0442\u0435\u0441\u044C \u0440\u043E\u043B\u044F\u043C\u0438.",
      prepSteps: ["\u041A\u0443\u043F\u0438\u0442\u044C 4-5 \u043A\u043E\u043D\u0442\u0440\u0430\u0441\u0442\u043D\u044B\u0445 \u0437\u0430\u043A\u0443\u0441\u043E\u043A", "\u041F\u043E\u0434\u0433\u043E\u0442\u043E\u0432\u0438\u0442\u044C \u043C\u044F\u0433\u043A\u0443\u044E \u043F\u043E\u0432\u044F\u0437\u043A\u0443 \u043D\u0430 \u0433\u043B\u0430\u0437\u0430", "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u043C\u0435\u0434\u043B\u0435\u043D\u043D\u044B\u0439 \u0434\u0436\u0430\u0437 \u0438\u043B\u0438 \u044D\u043C\u0431\u0438\u0435\u043D\u0442"],
      conversationStarters: ["\u041A\u0430\u043A\u043E\u0439 \u043C\u043E\u043C\u0435\u043D\u0442 \u043D\u0430\u0448\u0438\u0445 \u043E\u0442\u043D\u043E\u0448\u0435\u043D\u0438\u0439 \u0431\u044B\u043B \u0434\u043B\u044F \u0442\u0435\u0431\u044F \u0441\u0430\u043C\u044B\u043C \u0432\u043A\u0443\u0441\u043D\u044B\u043C \u0438 \u044F\u0440\u043A\u0438\u043C?", "\u041A\u0430\u043A\u043E\u0435 \u0431\u043B\u044E\u0434\u043E \u0438\u043B\u0438 \u043F\u043E\u0435\u0437\u0434\u043A\u0430 \u0431\u043E\u043B\u044C\u0448\u0435 \u0432\u0441\u0435\u0433\u043E \u0437\u0430\u043F\u043E\u043C\u043D\u0438\u043B\u0438\u0441\u044C \u043D\u0430\u043C \u043E\u0431\u043E\u0438\u043C?"]
    });
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0433\u0435\u043D\u0435\u0440\u0430\u0446\u0438\u0438 \u0441\u0432\u0438\u0434\u0430\u043D\u0438\u044F", err);
    return res.status(500).json({ error: "\u041E\u0448\u0438\u0431\u043A\u0430 \u0433\u0435\u043D\u0435\u0440\u0430\u0446\u0438\u0438 \u0441\u0432\u0438\u0434\u0430\u043D\u0438\u044F" });
  }
});

// src/server/modules/analytics/analytics.routes.ts
import { Router as Router6 } from "express";

// src/server/modules/analytics/analytics.service.ts
init_client();
init_schema();
import { and as and7, desc as desc2, eq as eq11, inArray as inArray2, or as or7 } from "drizzle-orm";

// src/server/services/insights.ts
init_client();
init_schema();
init_logger();
import crypto11 from "crypto";
async function detectRiskZones(metrics) {
  const risks = [];
  if (metrics.length < 14) return risks;
  const recent = metrics.slice(-7);
  const previous = metrics.slice(-14, -7);
  const getAvg = (arr, key) => arr.reduce((sum, m) => sum + m.radarScores[key], 0) / arr.length;
  const spheres = [
    { key: "trust", label: "\u0414\u043E\u0432\u0435\u0440\u0438\u0435" },
    { key: "communication", label: "\u041E\u0431\u0449\u0435\u043D\u0438\u0435" },
    { key: "passion", label: "\u0421\u0442\u0440\u0430\u0441\u0442\u044C" },
    { key: "sharedValues", label: "\u0426\u0435\u043D\u043D\u043E\u0441\u0442\u0438" },
    { key: "care", label: "\u0417\u0430\u0431\u043E\u0442\u0430" },
    { key: "dailyLife", label: "\u0411\u044B\u0442" }
  ];
  for (const s of spheres) {
    const prevAvg = getAvg(previous, s.key);
    const currAvg = getAvg(recent, s.key);
    if (prevAvg - currAvg >= 10) {
      risks.push(s.label);
    }
  }
  return risks;
}
async function generateWeeklyInsight(coupleId, contextData) {
  const today = /* @__PURE__ */ new Date();
  const todayStr = today.toISOString().split("T")[0];
  const sevenDaysAgo = /* @__PURE__ */ new Date();
  sevenDaysAgo.setDate(today.getDate() - 7);
  const sevenDaysAgoStr = sevenDaysAgo.toISOString().split("T")[0];
  const fourteenDaysAgo = /* @__PURE__ */ new Date();
  fourteenDaysAgo.setDate(today.getDate() - 14);
  const recentMetrics = await getTrends(coupleId, 14);
  const risks = await detectRiskZones(recentMetrics);
  const isRiskAlert = risks.length > 0;
  const type = isRiskAlert ? "risk_alert" : "weekly";
  const systemPrompt = `\u0422\u044B \u2014 \u044D\u043C\u043F\u0430\u0442\u0438\u0447\u043D\u044B\u0439 \u0418\u0418-\u043F\u0441\u0438\u0445\u043E\u043B\u043E\u0433 \u0421\u043E\u0432\u0430. 
\u0422\u0432\u043E\u044F \u0437\u0430\u0434\u0430\u0447\u0430 \u2014 \u043F\u0440\u043E\u0430\u043D\u0430\u043B\u0438\u0437\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0434\u0438\u043D\u0430\u043C\u0438\u043A\u0443 \u043E\u0442\u043D\u043E\u0448\u0435\u043D\u0438\u0439 \u043F\u0430\u0440\u044B \u0437\u0430 \u043D\u0435\u0434\u0435\u043B\u044E \u0438 \u0434\u0430\u0442\u044C \u043A\u043E\u0440\u043E\u0442\u043A\u0438\u0439 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u044E\u0449\u0438\u0439 \u0438\u043D\u0441\u0430\u0439\u0442.
\u041E\u0442\u0432\u0435\u0447\u0430\u0439 \u0421\u0422\u0420\u041E\u0413\u041E \u0432\u0430\u043B\u0438\u0434\u043D\u044B\u043C JSON \u0431\u0435\u0437 markdown, \u0431\u0435\u0437 \u043E\u0431\u0451\u0440\u0442\u043E\u043A \`\`\`json.
\u041E\u0436\u0438\u0434\u0430\u0435\u043C\u044B\u0439 \u0444\u043E\u0440\u043C\u0430\u0442:
{
  "weekSummary": "\u041A\u0440\u0430\u0442\u043A\u043E\u0435 \u0440\u0435\u0437\u044E\u043C\u0435 \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043D\u0438\u044F \u0438 \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u0438 \u043D\u0435\u0434\u0435\u043B\u0438 \u043D\u0430 2 \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u044F",
  "improvements": ["\u0423\u043B\u0443\u0447\u0448\u0435\u043D\u0438\u0435 1 (\u043A\u043E\u0440\u043E\u0442\u043A\u043E)", "\u0423\u043B\u0443\u0447\u0448\u0435\u043D\u0438\u0435 2"],
  "riskZones": ["\u0417\u043E\u043D\u0430 \u0440\u0438\u0441\u043A\u0430 1", "\u0417\u043E\u043D\u0430 \u0440\u0438\u0441\u043A\u0430 2"],
  "recommendation": "\u041E\u0434\u043D\u0430 \u043A\u043E\u043D\u043A\u0440\u0435\u0442\u043D\u0430\u044F \u043F\u0440\u0430\u043A\u0442\u0438\u043A\u0430 \u043D\u0430 \u043D\u0435\u0434\u0435\u043B\u044E \u043F\u043E \u043C\u0435\u0442\u043E\u0434\u0443 \u0413\u043E\u0442\u0442\u043C\u0430\u043D\u0430 \u0438\u043B\u0438 \u042D\u0424\u0422 (\u043C\u044F\u0433\u043A\u043E)",
  "conversationStarter": "\u0412\u043E\u043F\u0440\u043E\u0441 \u0434\u043B\u044F \u0434\u0443\u0448\u0435\u0432\u043D\u043E\u0433\u043E \u0434\u0438\u0430\u043B\u043E\u0433\u0430"
}

\u041A\u043E\u043D\u0442\u0435\u043A\u0441\u0442:
\u041F\u0430\u0440\u0430: ${contextData.p1Name} \u0438 ${contextData.p2Name}.
\u0423\u0440\u043E\u0432\u0435\u043D\u044C \u0434\u043E\u0432\u0435\u0440\u0438\u044F \u0437\u0430 \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0435 7 \u0434\u043D\u0435\u0439: ${recentMetrics[recentMetrics.length - 1]?.radarScores?.trust || 50}/100
\u0420\u0438\u0441\u043A\u0438 \u043F\u043E \u0434\u0435\u0442\u0435\u043A\u0446\u0438\u0438: ${risks.length > 0 ? risks.join(", ") : "\u041D\u0435\u0442"}.
\u0412\u0430\u0436\u043D\u043E: \u0411\u0443\u0434\u044C \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u044E\u0449\u0438\u043C, \u043D\u0435 \u0441\u0442\u0430\u0432\u044C \u043A\u0430\u0442\u0435\u0433\u043E\u0440\u0438\u0447\u043D\u044B\u0445 \u0434\u0438\u0430\u0433\u043D\u043E\u0437\u043E\u0432.`;
  let insightContent = null;
  try {
    const aiResponse = await callGroqChat([
      { role: "system", content: systemPrompt },
      { role: "user", content: "\u0421\u0433\u0435\u043D\u0435\u0440\u0438\u0440\u0443\u0439 \u043E\u0442\u0447\u0451\u0442 \u0434\u043B\u044F \u043D\u0430\u0448\u0435\u0439 \u043F\u0430\u0440\u044B \u043D\u0430 \u043E\u0441\u043D\u043E\u0432\u0435 \u0434\u0430\u043D\u043D\u044B\u0445." }
    ]);
    if (aiResponse) {
      const cleanJson = aiResponse.replace(/```json/g, "").replace(/```/g, "").trim();
      insightContent = JSON.parse(cleanJson);
    }
  } catch (err) {
    logger.info(`AI insight generation failed, using fallback: ${err.message}`);
  }
  if (!insightContent) {
    insightContent = {
      weekSummary: "\u042D\u0442\u0430 \u043D\u0435\u0434\u0435\u043B\u044F \u043F\u043E\u043A\u0430\u0437\u0430\u043B\u0430 \u0432\u0430\u0448\u0443 \u0441\u0442\u0430\u0431\u0438\u043B\u044C\u043D\u043E\u0441\u0442\u044C \u0438 \u0432\u0437\u0430\u0438\u043C\u043D\u043E\u0435 \u0443\u0432\u0430\u0436\u0435\u043D\u0438\u0435, \u043D\u0435\u0441\u043C\u043E\u0442\u0440\u044F \u043D\u0430 \u043F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u044B\u0435 \u0437\u0430\u0431\u043E\u0442\u044B.",
      improvements: ["\u0420\u0435\u0433\u0443\u043B\u044F\u0440\u043D\u044B\u0435 \u043E\u0442\u043C\u0435\u0442\u043A\u0438 \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043D\u0438\u044F", "\u041F\u043E\u0434\u0434\u0435\u0440\u0436\u0430\u043D\u0438\u0435 \u043A\u043E\u043D\u0442\u0430\u043A\u0442\u0430"],
      riskZones: risks.length > 0 ? risks : ["\u041D\u0435\u0434\u043E\u0441\u0442\u0430\u0442\u043E\u043A \u0432\u0440\u0435\u043C\u0435\u043D\u0438 \u043D\u0430 \u0434\u0432\u043E\u0438\u0445"],
      recommendation: "\u041F\u0440\u043E\u0432\u0435\u0434\u0438\u0442\u0435 20 \u043C\u0438\u043D\u0443\u0442 \u0432 \u0432\u044B\u0445\u043E\u0434\u043D\u044B\u0435, \u0434\u0435\u043B\u044F\u0441\u044C \u043C\u044B\u0441\u043B\u044F\u043C\u0438 \u0431\u0435\u0437 \u043E\u0442\u0432\u043B\u0435\u0447\u0435\u043D\u0438\u044F \u043D\u0430 \u0442\u0435\u043B\u0435\u0444\u043E\u043D\u044B.",
      conversationStarter: "\u041A\u0430\u043A\u043E\u0435 \u043C\u0433\u043D\u043E\u0432\u0435\u043D\u0438\u0435 \u043D\u0430 \u044D\u0442\u043E\u0439 \u043D\u0435\u0434\u0435\u043B\u0435 \u0437\u0430\u0441\u0442\u0430\u0432\u0438\u043B\u043E \u0442\u0435\u0431\u044F \u0443\u043B\u044B\u0431\u043D\u0443\u0442\u044C\u0441\u044F, \u0432\u0441\u043F\u043E\u043C\u0438\u043D\u0430\u044F \u043D\u0430\u0441?"
    };
  }
  if (isSqlConfigured() && db) {
    try {
      await db.insert(aiInsights).values({
        id: crypto11.randomUUID(),
        coupleId,
        type,
        content: insightContent,
        periodStart: sevenDaysAgoStr,
        periodEnd: todayStr,
        createdAt: today.toISOString()
      });
      logger.info(`Generated insight for ${coupleId} (${type})`);
    } catch (dbErr) {
      logger.info(`Failed to save insight for ${coupleId}: ${dbErr.message}`);
    }
  }
  return { type, content: insightContent, periodStart: sevenDaysAgoStr, periodEnd: todayStr };
}

// src/server/modules/tests/tests.service.ts
init_client();
init_schema();
import crypto12 from "crypto";
import { eq as eq10, and as and6 } from "drizzle-orm";

// src/shared/tests.registry.ts
var TESTS_REGISTRY = {
  "TEST-S1": {
    id: "TEST-S1",
    title: "\u0421\u0442\u0438\u043B\u0438 \u043F\u0440\u0438\u0432\u044F\u0437\u0430\u043D\u043D\u043E\u0441\u0442\u0438 (ECR)",
    sphere: "trust",
    totalQuestions: 6
  },
  "TEST-S2": {
    id: "TEST-S2",
    title: "\u041F\u044F\u0442\u044C \u044F\u0437\u044B\u043A\u043E\u0432 \u043B\u044E\u0431\u0432\u0438",
    sphere: "closeness",
    totalQuestions: 6
  },
  "TEST-S3": {
    id: "TEST-S3",
    title: "\u0427\u0435\u0442\u044B\u0440\u0435 \u0432\u0441\u0430\u0434\u043D\u0438\u043A\u0430 \u0413\u043E\u0442\u0442\u043C\u0430\u043D\u0430",
    sphere: "communication",
    totalQuestions: 5
  },
  "TEST-D2": {
    id: "TEST-D2",
    title: "\u0421\u0442\u0438\u043B\u0438 \u0440\u0430\u0437\u0440\u0435\u0448\u0435\u043D\u0438\u044F \u043A\u043E\u043D\u0444\u043B\u0438\u043A\u0442\u043E\u0432",
    sphere: "communication",
    totalQuestions: 5
  },
  "TEST-D1": {
    id: "TEST-D1",
    title: "\u0421\u0435\u043C\u0435\u0439\u043D\u044B\u0435 \u0441\u0446\u0435\u043D\u0430\u0440\u0438\u0438 \u0438 \u0440\u043E\u043B\u0438",
    sphere: "values",
    totalQuestions: 5
  },
  "TEST-S4": {
    id: "TEST-S4",
    title: "\u0422\u0440\u0435\u0443\u0433\u043E\u043B\u044C\u043D\u0438\u043A \u043B\u044E\u0431\u0432\u0438 \u0421\u0442\u0435\u0440\u043D\u0431\u0435\u0440\u0433\u0430",
    sphere: "intimacy",
    totalQuestions: 5
  },
  "TEST-C1": {
    id: "TEST-C1",
    title: "\u041D\u0430\u0448 \u0438\u0434\u0435\u0430\u043B\u044C\u043D\u044B\u0439 \u0434\u0435\u043D\u044C",
    sphere: "lifestyle",
    totalQuestions: 4
  },
  "TEST-PT": {
    id: "TEST-PT",
    title: "\u041F\u0440\u043E\u0444\u0438\u043B\u044C \u043B\u0438\u0447\u043D\u043E\u0441\u0442\u0438 (Big Five)",
    sphere: "lifestyle",
    totalQuestions: 8
  }
};
function getSphereByTestId(testId) {
  return TESTS_REGISTRY[testId]?.sphere;
}

// src/server/modules/tests/tests.service.ts
init_errors();

// src/server/modules/tests/psychometrics.calc.ts
function calculateIndividualVector(userAnswers) {
  const scales = {
    s1: 50,
    s2: 50,
    s3: 50,
    s4: 50,
    s5: 50,
    s6: 50,
    s7: 50,
    s8: 50,
    s9: 50,
    s10: 50,
    s11: 50,
    s12: 50,
    s13: 50,
    s14: 50,
    s15: 50,
    s16: 50,
    s17: 50,
    s18: 50,
    s19: 50,
    s20: 50,
    s21: 50,
    s22: 50,
    s23: 50,
    s24: 50
  };
  let totalToggles = 0;
  let rapidClicks = 0;
  let totalValidAnswers = 0;
  for (const ans of userAnswers) {
    if (!ans) continue;
    totalValidAnswers++;
    const val = Number(ans.selectedValue) || 0;
    let baseWeight = Number(ans.weight) || 1;
    const reactionMs = ans.reactionTimeMs != null ? Number(ans.reactionTimeMs) : null;
    const toggles = ans.toggleCount != null ? Number(ans.toggleCount) : 0;
    totalToggles += toggles;
    if (reactionMs !== null && reactionMs < 800) {
      rapidClicks++;
      baseWeight *= 0.85;
    }
    if (toggles >= 3) {
      baseWeight *= 0.9;
    }
    if (ans.rawPayload && typeof ans.rawPayload === "object") {
      const p = ans.rawPayload;
      if (p.s1 != null) scales.s1 += (Number(p.s1) - 2.5) * 6 * baseWeight;
      if (p.s2 != null) scales.s2 += (Number(p.s2) - 2.5) * 6 * baseWeight;
      if (p.s3 != null) scales.s3 += (Number(p.s3) - 2.5) * 6 * baseWeight;
      if (p.s4 != null) scales.s4 += (Number(p.s4) - 2.5) * 6 * baseWeight;
      if (p.s5 != null) scales.s5 += (Number(p.s5) - 2.5) * 6 * baseWeight;
      if (p.s6 != null) scales.s6 += (Number(p.s6) - 2.5) * 6 * baseWeight;
      if (p.s7 != null) scales.s7 += (Number(p.s7) - 2.5) * 6 * baseWeight;
      if (p.s8 != null) scales.s8 += (Number(p.s8) - 2.5) * 6 * baseWeight;
      if (p.words != null) scales.s5 += (Number(p.words) - 2.5) * 5 * baseWeight;
      if (p.time != null) scales.s6 += (Number(p.time) - 2.5) * 5 * baseWeight;
      if (p.acts != null) scales.s7 += (Number(p.acts) - 2.5) * 5 * baseWeight;
      if (p.touch != null) scales.s8 += (Number(p.touch) - 2.5) * 5 * baseWeight;
      if (p.intimacy != null) scales.s17 += (Number(p.intimacy) - 3.3) * 5 * baseWeight;
      if (p.passion != null) scales.s18 += (Number(p.passion) - 3.3) * 5 * baseWeight;
      if (p.commitment != null) scales.s15 += (Number(p.commitment) - 3.3) * 5 * baseWeight;
      if (p.energy != null) scales.s23 += (Number(p.energy) - 2.5) * 5 * baseWeight;
      if (p.order != null) scales.s21 += (Number(p.order) - 2.5) * 5 * baseWeight;
      if (p.novelty != null) scales.s24 += (Number(p.novelty) - 2.5) * 5 * baseWeight;
      if (p.harmony != null) scales.s5 += (Number(p.harmony) - 2.5) * 5 * baseWeight;
    }
    const qId = ans.questionId || "";
    const valStr = String(ans.selectedValue);
    if (qId.startsWith("q-s1") || qId.startsWith("sit-1")) {
      if (valStr.includes("anxiety") || valStr.includes("pursuit") || valStr.includes("urgent")) {
        scales.s1 += 12 * baseWeight;
        scales.s9 += 10 * baseWeight;
      } else if (valStr.includes("avoid") || valStr.includes("solitary") || valStr.includes("silence")) {
        scales.s2 += 12 * baseWeight;
        scales.s10 += 10 * baseWeight;
      } else if (valStr.includes("secure") || valStr.includes("team") || valStr.includes("calm")) {
        scales.s4 += 12 * baseWeight;
        scales.s12 += 10 * baseWeight;
        scales.s1 -= 6 * baseWeight;
        scales.s2 -= 6 * baseWeight;
      } else if (valStr.includes("care") || valStr.includes("tea")) {
        scales.s7 += 10 * baseWeight;
        scales.s4 += 6 * baseWeight;
      }
    } else if (qId.startsWith("q-s2") || qId.startsWith("sit-2")) {
      if (valStr.includes("words")) scales.s5 += 14 * baseWeight;
      else if (valStr.includes("time")) scales.s6 += 14 * baseWeight;
      else if (valStr.includes("acts")) scales.s7 += 14 * baseWeight;
      else if (valStr.includes("touch")) scales.s8 += 14 * baseWeight;
      else if (valStr.includes("gifts")) {
        scales.s7 += 8 * baseWeight;
        scales.s5 += 6 * baseWeight;
      }
    } else if (qId.startsWith("q-s3") || qId.startsWith("sit-3")) {
      if (valStr.includes("soft_startup") || valStr.includes("empathy") || valStr.includes("gottman")) {
        scales.s12 += 14 * baseWeight;
        scales.s4 += 8 * baseWeight;
        scales.s11 -= 8 * baseWeight;
      } else if (valStr.includes("bottle") || valStr.includes("snark") || valStr.includes("criticism")) {
        scales.s11 += 14 * baseWeight;
        scales.s9 += 8 * baseWeight;
      } else if (valStr.includes("stonewall") || valStr.includes("shut_down")) {
        scales.s10 += 14 * baseWeight;
        scales.s2 += 8 * baseWeight;
      } else if (valStr.includes("autonomy") || valStr.includes("solitude")) {
        scales.s13 += 14 * baseWeight;
        scales.s23 -= 8 * baseWeight;
      } else if (valStr.includes("together") || valStr.includes("fusion")) {
        scales.s13 -= 10 * baseWeight;
        scales.s6 += 8 * baseWeight;
      }
    } else if (qId.startsWith("q-c1") || qId.startsWith("sit-4")) {
      if (valStr.includes("order") || valStr.includes("active") || valStr.includes("clean")) {
        scales.s21 += 12 * baseWeight;
      } else if (valStr.includes("cozy") || valStr.includes("relax") || valStr.includes("flexible")) {
        scales.s21 -= 8 * baseWeight;
      }
      if (valStr.includes("common") || valStr.includes("shared_budget")) {
        scales.s22 += 14 * baseWeight;
      } else if (valStr.includes("split") || valStr.includes("separate")) {
        scales.s22 -= 10 * baseWeight;
        scales.s13 += 8 * baseWeight;
      }
      if (valStr.includes("ambition") || valStr.includes("invest")) {
        scales.s14 += 12 * baseWeight;
      } else if (valStr.includes("comfort") || valStr.includes("present")) {
        scales.s14 -= 8 * baseWeight;
      }
    } else if (qId.startsWith("q-s4") || qId.startsWith("sit-5")) {
      if (valStr.includes("passion") || valStr.includes("spark") || valStr.includes("spontaneous")) {
        scales.s18 += 14 * baseWeight;
        scales.s19 += 10 * baseWeight;
      } else if (valStr.includes("gentle") || valStr.includes("safety_first")) {
        scales.s17 += 14 * baseWeight;
      }
      if (valStr.includes("open_fantasies") || valStr.includes("taboo_low")) {
        scales.s20 += 14 * baseWeight;
      } else if (valStr.includes("deep_dialogue")) {
        scales.s4 += 10 * baseWeight;
        scales.s17 += 8 * baseWeight;
      }
    } else if (qId.startsWith("q-d1") || qId.startsWith("q-d2") || qId.startsWith("sit-6")) {
      if (valStr.includes("traditions") || valStr.includes("family")) scales.s16 += 14 * baseWeight;
      if (valStr.includes("children") || valStr.includes("solid_commitment")) scales.s15 += 14 * baseWeight;
      if (valStr.includes("crisis_hardy") || valStr.includes("team_bond") || valStr.includes("collaborating")) {
        scales.s24 += 14 * baseWeight;
        scales.s12 += 10 * baseWeight;
      }
    } else if (qId.startsWith("q-pt")) {
      if (valStr.includes("extravert") || valStr === "connector" || valStr === "social_support" || valStr === "novelty_craving") {
        scales.s23 += 12 * baseWeight;
      } else if (valStr.includes("introvert") || valStr === "deep_observer") {
        scales.s23 -= 10 * baseWeight;
        scales.s13 += 6 * baseWeight;
      }
      if (valStr === "structured" || valStr === "order_architect" || valStr === "duty_first" || valStr === "quiet_anchor" || valStr === "host_control") {
        scales.s21 += 12 * baseWeight;
      } else if (valStr === "spontaneous" || valStr === "creative_chaos" || valStr === "options_open") {
        scales.s21 -= 8 * baseWeight;
        scales.s18 += 6 * baseWeight;
      } else if (valStr === "cyclic_order") {
        scales.s21 += 4 * baseWeight;
      }
      if (valStr === "generator" || valStr === "curious_problem" || valStr === "novelty_craving" || valStr === "options_open") {
        scales.s24 += 12 * baseWeight;
      }
      if (valStr === "neurotic_reaction") {
        scales.s1 += 10 * baseWeight;
        scales.s12 -= 8 * baseWeight;
      } else if (valStr === "stable_focus") {
        scales.s12 += 12 * baseWeight;
        scales.s1 -= 6 * baseWeight;
      }
      if (valStr === "empathic_probe" || valStr === "deep_bond") {
        scales.s5 += 8 * baseWeight;
        scales.s4 += 6 * baseWeight;
      }
      if (valStr === "direct_logic" || valStr === "calm_assertive") {
        scales.s12 += 8 * baseWeight;
      }
      if (valStr === "ritual_home") {
        scales.s16 += 8 * baseWeight;
        scales.s24 -= 4 * baseWeight;
      }
    }
  }
  const clamp2 = (v) => Math.round(Math.min(100, Math.max(10, v)) * 10) / 10;
  for (const k of Object.keys(scales)) {
    scales[k] = clamp2(scales[k]);
  }
  const dominantVectors = {
    trustSafety: clamp2((scales.s4 + (100 - scales.s1) + (100 - scales.s2) + (100 - scales.s3)) / 4),
    emotionalCloseness: clamp2((scales.s5 + scales.s6 + scales.s7 + scales.s8) / 4),
    conflictDynamics: clamp2((scales.s12 + (100 - scales.s9) + (100 - scales.s10) + (100 - scales.s11)) / 4),
    valuesHorizon: clamp2((scales.s13 + scales.s14 + scales.s15 + scales.s16) / 4),
    intimacyPassion: clamp2((scales.s17 + scales.s18 + scales.s19 + scales.s20) / 4),
    lifestyleResilience: clamp2((scales.s21 + scales.s22 + scales.s23 + scales.s24) / 4)
  };
  let consistency = 95;
  if (totalValidAnswers > 0) {
    const rapidRate = rapidClicks / totalValidAnswers;
    const toggleRate = totalToggles / totalValidAnswers;
    consistency -= rapidRate * 30;
    consistency -= Math.min(25, toggleRate * 10);
  }
  consistency = Math.max(40, Math.min(100, Math.round(consistency)));
  return {
    traitScores: scales,
    dominantVectors,
    eSafety: dominantVectors.trustSafety,
    aAutonomy: scales.s13,
    cCloseness: dominantVectors.emotionalCloseness,
    rRepair: dominantVectors.conflictDynamics,
    vFuture: dominantVectors.valuesHorizon,
    consistencyScore: consistency
  };
}

// src/server/modules/tests/couple-matrix.calc.ts
function calculateCoupleMatrix(p1Scales, p2Scales) {
  const clamp2 = (v) => Math.round(Math.min(100, Math.max(10, v)) * 10) / 10;
  const avgS4 = (p1Scales.s4 + p2Scales.s4) / 2;
  const avgSuspicionSafety = (200 - p1Scales.s3 - p2Scales.s3) / 2;
  const deltaAttachment = (Math.abs(p1Scales.s1 - p2Scales.s1) + Math.abs(p1Scales.s2 - p2Scales.s2)) / 2;
  const trustScore = clamp2(avgS4 * 0.45 + avgSuspicionSafety * 0.35 + (100 - deltaAttachment) * 0.2);
  const avgChannels = (p1Scales.s5 + p2Scales.s5 + p1Scales.s6 + p2Scales.s6 + p1Scales.s7 + p2Scales.s7 + p1Scales.s8 + p2Scales.s8) / 8;
  const touchMatch = 100 - Math.abs(p1Scales.s8 - p2Scales.s8);
  const timeMatch = 100 - Math.abs(p1Scales.s6 - p2Scales.s6);
  const closenessScore = clamp2(avgChannels * 0.6 + touchMatch * 0.2 + timeMatch * 0.2);
  const avgSoothing = (p1Scales.s12 + p2Scales.s12) / 2;
  const avgLowCriticism = (200 - p1Scales.s11 - p2Scales.s11) / 2;
  let conflictBase = avgSoothing * 0.55 + avgLowCriticism * 0.45;
  const destructivePatterns = [];
  const isP1PursuitP2Withdraw = p1Scales.s9 >= 65 && p2Scales.s10 >= 65;
  const isP2PursuitP1Withdraw = p2Scales.s9 >= 65 && p1Scales.s10 >= 65;
  if (isP1PursuitP2Withdraw || isP2PursuitP1Withdraw) {
    conflictBase -= 20;
    destructivePatterns.push("\u041F\u0430\u0442\u0442\u0435\u0440\u043D \xAB\u041F\u0440\u0435\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u2014 \u0414\u0438\u0441\u0442\u0430\u043D\u0446\u0438\u0440\u0443\u044E\u0449\u0438\u0439\u0441\u044F\xBB (Pursuit-Withdrawal loop)");
  }
  const communicationScore = clamp2(conflictBase);
  const deltaAutonomy = Math.abs(p1Scales.s13 - p2Scales.s13);
  const deltaAmbitions = Math.abs(p1Scales.s14 - p2Scales.s14);
  const deltaKids = Math.abs(p1Scales.s15 - p2Scales.s15);
  const deltaTraditions = Math.abs(p1Scales.s16 - p2Scales.s16);
  const avgFutureCommitment = (p1Scales.s15 + p2Scales.s15) / 2;
  const valuesPenalty = deltaKids * 0.35 + deltaAmbitions * 0.25 + deltaAutonomy * 0.25 + deltaTraditions * 0.15;
  const valuesScore = clamp2(avgFutureCommitment * 0.4 + (100 - valuesPenalty) * 0.6);
  const avgDesireTrigger = (p1Scales.s17 + p2Scales.s17) / 2;
  const avgInitiative = (p1Scales.s19 + p2Scales.s19) / 2;
  const avgOpenness = (p1Scales.s20 + p2Scales.s20) / 2;
  const deltaSpontaneity = Math.abs(p1Scales.s18 - p2Scales.s18);
  const intimacyScore = clamp2(avgDesireTrigger * 0.35 + avgInitiative * 0.25 + avgOpenness * 0.2 + (100 - deltaSpontaneity) * 0.2);
  const deltaOrder = Math.abs(p1Scales.s21 - p2Scales.s21);
  const deltaBudget = Math.abs(p1Scales.s22 - p2Scales.s22);
  const avgCrisisHardiness = (p1Scales.s24 + p2Scales.s24) / 2;
  const lifestyleScore = clamp2(avgCrisisHardiness * 0.4 + (100 - deltaOrder * 0.4 - deltaBudget * 0.4) * 0.6);
  const radar = {
    trust: trustScore,
    closeness: closenessScore,
    communication: communicationScore,
    values: valuesScore,
    intimacy: intimacyScore,
    lifestyle: lifestyleScore
  };
  const overallScore = Math.round(
    (trustScore + closenessScore + communicationScore + valuesScore + intimacyScore + lifestyleScore) / 6
  );
  const spheresList = [
    { key: "trust", score: trustScore, nameRu: "\u0414\u043E\u0432\u0435\u0440\u0438\u0435" },
    { key: "closeness", score: closenessScore, nameRu: "\u0411\u043B\u0438\u0437\u043E\u0441\u0442\u044C" },
    { key: "communication", score: communicationScore, nameRu: "\u041E\u0431\u0449\u0435\u043D\u0438\u0435" },
    { key: "values", score: valuesScore, nameRu: "\u0426\u0435\u043D\u043D\u043E\u0441\u0442\u0438" },
    { key: "intimacy", score: intimacyScore, nameRu: "\u0418\u043D\u0442\u0438\u043C\u043D\u043E\u0441\u0442\u044C" },
    { key: "lifestyle", score: lifestyleScore, nameRu: "\u0411\u044B\u0442" }
  ].sort((a, b) => b.score - a.score);
  const leadKeys = [spheresList[0].key, spheresList[1].key];
  const leadPair = `${leadKeys[0]}_${leadKeys[1]}`;
  const reverseLeadPair = `${leadKeys[1]}_${leadKeys[0]}`;
  const ARCHETYPE_MAP = {
    "trust_values": {
      title: "\xAB\u041D\u0430\u0434\u0451\u0436\u043D\u0430\u044F \u0433\u0430\u0432\u0430\u043D\u044C & \u041E\u0431\u0449\u0438\u0439 \u0433\u043E\u0440\u0438\u0437\u043E\u043D\u0442\xBB",
      desc: "\u0412\u0430\u0448 \u0441\u043E\u044E\u0437 \u0431\u0430\u0437\u0438\u0440\u0443\u0435\u0442\u0441\u044F \u043D\u0430 \u0433\u043B\u0443\u0431\u043E\u043A\u043E\u043C \u0432\u0437\u0430\u0438\u043C\u043D\u043E\u043C \u0434\u043E\u0432\u0435\u0440\u0438\u0438, \u044D\u043C\u043E\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u043E\u0439 \u0437\u0430\u0449\u0438\u0449\u0451\u043D\u043D\u043E\u0441\u0442\u0438 \u0438 \u0441\u043E\u0437\u0432\u0443\u0447\u0438\u0438 \u0433\u043B\u0430\u0432\u043D\u044B\u0445 \u0436\u0438\u0437\u043D\u0435\u043D\u043D\u044B\u0445 \u0446\u0435\u043B\u0435\u0439."
    },
    "closeness_communication": {
      title: "\xAB\u0413\u043B\u0443\u0431\u043E\u043A\u0438\u0439 \u043A\u043E\u043D\u0442\u0430\u043A\u0442 & \u0411\u0435\u0440\u0435\u0436\u043D\u044B\u0439 \u0442\u044B\u043B\xBB",
      desc: "\u0412\u044B\u0441\u043E\u043A\u0430\u044F \u044D\u043C\u043E\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u0430\u044F \u0447\u0443\u0442\u043A\u043E\u0441\u0442\u044C, \u0443\u043C\u0435\u043D\u0438\u0435 \u0432\u043E\u0432\u0440\u0435\u043C\u044F \u0441\u043B\u044B\u0448\u0430\u0442\u044C \u0434\u0440\u0443\u0433 \u0434\u0440\u0443\u0433\u0430 \u0438 \u0440\u0435\u0448\u0430\u0442\u044C \u043B\u044E\u0431\u044B\u0435 \u0440\u0430\u0437\u043D\u043E\u0433\u043B\u0430\u0441\u0438\u044F \u0447\u0435\u0440\u0435\u0437 \u0438\u0441\u043A\u0440\u0435\u043D\u043D\u0438\u0439 \u0434\u0438\u0430\u043B\u043E\u0433."
    },
    "intimacy_closeness": {
      title: "\xAB\u0416\u0438\u0432\u043E\u0435 \u043F\u043B\u0430\u043C\u044F & \u042D\u043C\u043E\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u044B\u0439 \u0440\u0435\u0437\u043E\u043D\u0430\u043D\u0441\xBB",
      desc: "\u0413\u0430\u0440\u043C\u043E\u043D\u0438\u0447\u043D\u043E\u0435 \u0441\u043E\u0447\u0435\u0442\u0430\u043D\u0438\u0435 \u0440\u043E\u043C\u0430\u043D\u0442\u0438\u0447\u0435\u0441\u043A\u043E\u0433\u043E \u0432\u043B\u0435\u0447\u0435\u043D\u0438\u044F, \u043D\u0435\u0436\u043D\u043E\u0441\u0442\u0438 \u0438 \u0441\u043F\u043E\u0441\u043E\u0431\u043D\u043E\u0441\u0442\u0438 \u043E\u0442\u043A\u0440\u044B\u0442\u043E \u0434\u0435\u043B\u0438\u0442\u044C\u0441\u044F \u0441\u043E\u043A\u0440\u043E\u0432\u0435\u043D\u043D\u044B\u043C\u0438 \u0436\u0435\u043B\u0430\u043D\u0438\u044F\u043C\u0438."
    },
    "values_lifestyle": {
      title: "\xAB\u0422\u0430\u043D\u0434\u0435\u043C \u0430\u0440\u0445\u0438\u0442\u0435\u043A\u0442\u043E\u0440\u043E\u0432 & \u041F\u0440\u043E\u0447\u043D\u044B\u0439 \u0444\u0443\u043D\u0434\u0430\u043C\u0435\u043D\u0442\xBB",
      desc: "\u0421\u043B\u0430\u0436\u0435\u043D\u043D\u0430\u044F \u043A\u043E\u043C\u0430\u043D\u0434\u0430 \u0435\u0434\u0438\u043D\u043E\u043C\u044B\u0448\u043B\u0435\u043D\u043D\u0438\u043A\u043E\u0432: \u0435\u0434\u0438\u043D\u044B\u0435 \u0444\u0438\u043D\u0430\u043D\u0441\u043E\u0432\u044B\u0435 \u043E\u0440\u0438\u0435\u043D\u0442\u0438\u0440\u044B, \u0441\u043E\u0433\u043B\u0430\u0441\u043E\u0432\u0430\u043D\u043D\u044B\u0439 \u0431\u044B\u0442\u043E\u0432\u043E\u0439 \u0443\u043A\u043B\u0430\u0434 \u0438 \u0443\u0432\u0435\u0440\u0435\u043D\u043D\u043E\u0441\u0442\u044C \u0432 \u0431\u0443\u0434\u0443\u0449\u0435\u043C."
    },
    "trust_communication": {
      title: "\xAB\u041E\u0442\u043A\u0440\u044B\u0442\u0430\u044F \u0433\u0430\u0432\u0430\u043D\u044C & \u041E\u0441\u043E\u0437\u043D\u0430\u043D\u043D\u044B\u0439 \u0434\u0438\u0430\u043B\u043E\u0433\xBB",
      desc: "\u0421\u043F\u043E\u043A\u043E\u0439\u043D\u0430\u044F \u043F\u0441\u0438\u0445\u043E\u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u0430\u044F \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u044C \u0438 \u043C\u0430\u0441\u0442\u0435\u0440\u0441\u0442\u0432\u043E \u044D\u043A\u043E\u043B\u043E\u0433\u0438\u0447\u043D\u043E\u0439 \u043A\u043E\u043C\u043C\u0443\u043D\u0438\u043A\u0430\u0446\u0438\u0438 \u0434\u0430\u0436\u0435 \u0432 \u0441\u0442\u0440\u0435\u0441\u0441\u043E\u0432\u044B\u0445 \u0441\u0438\u0442\u0443\u0430\u0446\u0438\u044F\u0445."
    },
    "lifestyle_trust": {
      title: "\xAB\u0423\u0432\u0435\u0440\u0435\u043D\u043D\u044B\u0439 \u0442\u044B\u043B & \u0412\u0437\u0430\u0438\u043C\u043D\u0430\u044F \u043E\u043F\u043E\u0440\u0430\xBB",
      desc: "\u0412\u044B\u0441\u043E\u043A\u0430\u044F \u0436\u0438\u0437\u043D\u0435\u0441\u0442\u043E\u0439\u043A\u043E\u0441\u0442\u044C, \u043F\u0440\u0435\u0434\u0441\u043A\u0430\u0437\u0443\u0435\u043C\u043E\u0441\u0442\u044C \u0434\u043E\u0433\u043E\u0432\u043E\u0440\u0451\u043D\u043D\u043E\u0441\u0442\u0435\u0439 \u0438 \u0432\u0437\u0430\u0438\u043C\u043D\u0430\u044F \u0437\u0430\u0431\u043E\u0442\u0430 \u0432 \u043F\u043E\u0432\u0441\u0435\u0434\u043D\u0435\u0432\u043D\u044B\u0445 \u0434\u0435\u043B\u0430\u0445."
    },
    "trust_closeness": {
      title: "\xAB\u0422\u0451\u043F\u043B\u0430\u044F \u0433\u0430\u0432\u0430\u043D\u044C & \u0411\u0435\u0437\u0443\u0441\u043B\u043E\u0432\u043D\u043E\u0435 \u043F\u0440\u0438\u043D\u044F\u0442\u0438\u0435\xBB",
      desc: "\u041F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E \u043D\u0435\u0436\u043D\u043E\u0441\u0442\u0438, \u0433\u0434\u0435 \u043A\u0430\u0436\u0434\u044B\u0439 \u043C\u043E\u0436\u0435\u0442 \u0431\u044B\u0442\u044C \u0443\u044F\u0437\u0432\u0438\u043C\u044B\u043C \u0438 \u0447\u0443\u0432\u0441\u0442\u0432\u043E\u0432\u0430\u0442\u044C \u0441\u0435\u0431\u044F \u043F\u043E-\u043D\u0430\u0441\u0442\u043E\u044F\u0449\u0435\u043C\u0443 \u043D\u0443\u0436\u043D\u044B\u043C \u0438 \u043B\u044E\u0431\u0438\u043C\u044B\u043C."
    },
    "communication_values": {
      title: "\xAB\u0421\u0442\u0440\u0430\u0442\u0435\u0433\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u0441\u043E\u044E\u0437 & \u041E\u0441\u043E\u0437\u043D\u0430\u043D\u043D\u044B\u0439 \u0433\u043E\u0440\u0438\u0437\u043E\u043D\u0442\xBB",
      desc: "\u042F\u0441\u043D\u043E\u0435 \u043F\u043E\u043D\u0438\u043C\u0430\u043D\u0438\u0435 \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u043D\u043E\u0433\u043E \u0431\u0443\u0434\u0443\u0449\u0435\u0433\u043E, \u0443\u043C\u0435\u043D\u0438\u0435 \u0434\u043E\u0433\u043E\u0432\u0430\u0440\u0438\u0432\u0430\u0442\u044C\u0441\u044F \u043F\u043E \u043A\u043B\u044E\u0447\u0435\u0432\u044B\u043C \u0440\u0430\u0437\u0432\u0438\u043B\u043A\u0430\u043C \u0431\u0435\u0437 \u0441\u043A\u0440\u044B\u0442\u043E\u0433\u043E \u043D\u0430\u043F\u0440\u044F\u0436\u0435\u043D\u0438\u044F."
    },
    "intimacy_trust": {
      title: "\xAB\u0418\u0441\u043A\u0440\u044F\u0449\u0430\u044F\u0441\u044F \u0433\u043B\u0443\u0431\u0438\u043D\u0430 & \u0414\u043E\u0432\u0435\u0440\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439 \u043A\u043E\u043D\u0442\u0430\u043A\u0442\xBB",
      desc: "\u0413\u043B\u0443\u0431\u043E\u043A\u043E\u0435 \u0434\u043E\u0432\u0435\u0440\u0438\u0435 \u043A \u0442\u0435\u043B\u0443 \u0438 \u0447\u0443\u0432\u0441\u0442\u0432\u0430\u043C \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430, \u0434\u0435\u043B\u0430\u044E\u0449\u0435\u0435 \u0438\u043D\u0442\u0438\u043C\u043D\u0443\u044E \u0431\u043B\u0438\u0437\u043E\u0441\u0442\u044C \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u043E\u043C \u0432\u0437\u0430\u0438\u043C\u043D\u043E\u0433\u043E \u0440\u0435\u0441\u0443\u0440\u0441\u0430."
    },
    "lifestyle_closeness": {
      title: "\xAB\u0423\u044E\u0442\u043D\u044B\u0439 \u043E\u0447\u0430\u0433 & \u0422\u0451\u043F\u043B\u043E\u0435 \u0441\u043E\u0437\u0432\u0443\u0447\u0438\u0435\xBB",
      desc: "\u0420\u0430\u0434\u043E\u0441\u0442\u044C \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u043D\u043E\u0433\u043E \u0431\u044B\u0442\u0430, \u0431\u0435\u0440\u0435\u0436\u043D\u044B\u0435 \u0440\u0438\u0442\u0443\u0430\u043B\u044B \u0437\u0430\u0431\u043E\u0442\u044B \u0438 \u043A\u043E\u043C\u0444\u043E\u0440\u0442\u043D\u043E\u0435 \u0440\u0430\u0441\u043F\u0440\u0435\u0434\u0435\u043B\u0435\u043D\u0438\u0435 \u0434\u043E\u043C\u0430\u0448\u043D\u0435\u0433\u043E \u0432\u0440\u0435\u043C\u0435\u043D\u0438."
    }
  };
  const matchedArchetype = ARCHETYPE_MAP[leadPair] || ARCHETYPE_MAP[reverseLeadPair] || {
    title: "\xAB\u0413\u0430\u0440\u043C\u043E\u043D\u0438\u0447\u043D\u044B\u0439 \u0442\u0430\u043D\u0434\u0435\u043C & \u0421\u043E\u0432\u043C\u0435\u0441\u0442\u043D\u044B\u0439 \u0440\u043E\u0441\u0442\xBB",
    desc: "\u041E\u0442\u043D\u043E\u0448\u0435\u043D\u0438\u044F \u0440\u0430\u0437\u0432\u0438\u0432\u0430\u044E\u0442\u0441\u044F \u043D\u0430 \u0441\u0431\u0430\u043B\u0430\u043D\u0441\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u043E\u0439 \u043E\u0441\u043D\u043E\u0432\u0435 \u044D\u043C\u043E\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u043E\u0433\u043E \u0442\u0435\u043F\u043B\u0430, \u0443\u0432\u0430\u0436\u0435\u043D\u0438\u044F \u043A \u0433\u0440\u0430\u043D\u0438\u0446\u0430\u043C \u0438 \u043E\u0431\u0449\u0438\u0445 \u0446\u0435\u043B\u0435\u0439."
  };
  const synergyPoints = [];
  if (trustScore >= 75) {
    synergyPoints.push({
      sphere: "trust",
      title: "\u0412\u044B\u0441\u043E\u043A\u0430\u044F \u044D\u043C\u043E\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u0430\u044F \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u044C",
      description: "\u0423\u0432\u0435\u0440\u0435\u043D\u043D\u043E\u0441\u0442\u044C \u0432 \u043D\u0430\u0434\u0451\u0436\u043D\u043E\u0441\u0442\u0438 \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430 \u0438 \u0433\u043E\u0442\u043E\u0432\u043D\u043E\u0441\u0442\u044C \u0431\u044B\u0442\u044C \u043E\u0442\u043A\u0440\u044B\u0442\u044B\u043C\u0438 \u0431\u0435\u0437 \u0441\u0442\u0440\u0430\u0445\u0430 \u043E\u0441\u0443\u0436\u0434\u0435\u043D\u0438\u044F.",
      score: trustScore,
      statusLabel: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u043D\u044B\u0439 \u0440\u0435\u0437\u043E\u043D\u0430\u043D\u0441"
    });
  } else if (trustScore >= 50) {
    synergyPoints.push({
      sphere: "trust",
      title: "\u0411\u0430\u0437\u043E\u0432\u043E\u0435 \u0434\u043E\u0432\u0435\u0440\u0438\u0435 \u0438 \u043E\u043F\u043E\u0440\u0430",
      description: "\u0425\u043E\u0440\u043E\u0448\u0438\u0439 \u0444\u0443\u043D\u0434\u0430\u043C\u0435\u043D\u0442 \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u0438 \u0441 \u043F\u043E\u0442\u0435\u043D\u0446\u0438\u0430\u043B\u043E\u043C \u0434\u043B\u044F \u0435\u0449\u0451 \u0431\u043E\u043B\u044C\u0448\u0435\u0439 \u0433\u043B\u0443\u0431\u0438\u043D\u044B \u043A\u043E\u043D\u0442\u0430\u043A\u0442\u0430.",
      score: trustScore,
      statusLabel: "\u0417\u043E\u043D\u0430 \u0441\u0438\u043D\u0435\u0440\u0433\u0438\u0438"
    });
  }
  if (closenessScore >= 75) {
    synergyPoints.push({
      sphere: "closeness",
      title: "\u042D\u043C\u043E\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u044B\u0439 \u0440\u0435\u0437\u043E\u043D\u0430\u043D\u0441 \u0438 \u0442\u0435\u043F\u043B\u043E",
      description: "\u0421\u043E\u0432\u043F\u0430\u0434\u0435\u043D\u0438\u0435 \u0433\u043B\u0430\u0432\u043D\u044B\u0445 \u043A\u0430\u043D\u0430\u043B\u043E\u0432 \u0437\u0430\u0431\u043E\u0442\u044B \u0438 \u0432\u0437\u0430\u0438\u043C\u043D\u0430\u044F \u0447\u0443\u0442\u043A\u043E\u0441\u0442\u044C \u043A \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043D\u0438\u044E \u0434\u0440\u0443\u0433 \u0434\u0440\u0443\u0433\u0430.",
      score: closenessScore,
      statusLabel: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u043D\u044B\u0439 \u0440\u0435\u0437\u043E\u043D\u0430\u043D\u0441"
    });
  }
  if (valuesScore >= 75) {
    synergyPoints.push({
      sphere: "values",
      title: "\u0415\u0434\u0438\u043D\u0441\u0442\u0432\u043E \u0436\u0438\u0437\u043D\u0435\u043D\u043D\u044B\u0445 \u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442\u043E\u0432",
      description: "\u0421\u043E\u0433\u043B\u0430\u0441\u043E\u0432\u0430\u043D\u043D\u044B\u0439 \u0432\u0437\u0433\u043B\u044F\u0434 \u043D\u0430 \u0440\u0430\u0437\u0432\u0438\u0442\u0438\u0435 \u0441\u043E\u044E\u0437\u0430, \u0441\u0435\u043C\u0435\u0439\u043D\u044B\u0435 \u0446\u0435\u043D\u043D\u043E\u0441\u0442\u0438 \u0438 \u0434\u043E\u043B\u0433\u043E\u0441\u0440\u043E\u0447\u043D\u044B\u0435 \u0446\u0435\u043B\u0438.",
      score: valuesScore,
      statusLabel: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u043D\u044B\u0439 \u0440\u0435\u0437\u043E\u043D\u0430\u043D\u0441"
    });
  }
  if (lifestyleScore >= 70) {
    synergyPoints.push({
      sphere: "lifestyle",
      title: "\u0421\u043B\u0430\u0436\u0435\u043D\u043D\u043E\u0441\u0442\u044C \u0432 \u0431\u044B\u0442\u0443 \u0438 \u043A\u0440\u0438\u0437\u0438\u0441\u0430\u0445",
      description: "\u0423\u043C\u0435\u043D\u0438\u0435 \u0431\u044B\u0441\u0442\u0440\u043E \u043D\u0430\u0445\u043E\u0434\u0438\u0442\u044C \u043A\u043E\u043D\u0441\u0435\u043D\u0441\u0443\u0441 \u0432 \u043F\u0440\u0430\u043A\u0442\u0438\u0447\u0435\u0441\u043A\u0438\u0445 \u0432\u043E\u043F\u0440\u043E\u0441\u0430\u0445 \u0438 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0442\u044C \u043F\u043E\u0440\u044F\u0434\u043E\u043A.",
      score: lifestyleScore,
      statusLabel: "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u043D\u044B\u0439 \u0440\u0435\u0437\u043E\u043D\u0430\u043D\u0441"
    });
  }
  const growthZones = [];
  if (deltaAutonomy >= 25) {
    growthZones.push({
      sphere: "values",
      title: "\u0420\u0430\u0437\u043D\u044B\u0439 \u0442\u0435\u043C\u043F \u0430\u0432\u0442\u043E\u043D\u043E\u043C\u0438\u0438 \u0438 \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u043D\u043E\u0441\u0442\u0438",
      description: "\u041E\u0434\u0438\u043D \u0438\u0437 \u0432\u0430\u0441 \u043D\u0443\u0436\u0434\u0430\u0435\u0442\u0441\u044F \u0432 \u0447\u0443\u0442\u044C \u0431\u043E\u043B\u044C\u0448\u0435\u043C \u043B\u0438\u0447\u043D\u043E\u043C \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0435 \u0434\u043B\u044F \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F, \u0442\u043E\u0433\u0434\u0430 \u043A\u0430\u043A \u0432\u0442\u043E\u0440\u043E\u0439 \u0446\u0435\u043D\u0438\u0442 \u0431\u043E\u043B\u0435\u0435 \u043F\u043B\u043E\u0442\u043D\u044B\u0439 \u043A\u043E\u043D\u0442\u0430\u043A\u0442.",
      gap: Math.round(deltaAutonomy),
      statusLabel: deltaAutonomy >= 40 ? "\u0422\u043E\u0447\u043A\u0430 \u0440\u0430\u0441\u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0430" : "\u0417\u043E\u043D\u0430 \u0441\u0438\u043D\u0435\u0440\u0433\u0438\u0438 \u0438 \u0440\u043E\u0441\u0442\u0430",
      recommendation: "\u0417\u0430\u0440\u0430\u043D\u0435\u0435 \u043F\u043B\u0430\u043D\u0438\u0440\u0443\u0439\u0442\u0435 \xAB\u0447\u0430\u0441\u044B \u0430\u0432\u0442\u043E\u043D\u043E\u043C\u0438\u0438\xBB \u0431\u0435\u0437 \u0447\u0443\u0432\u0441\u0442\u0432\u0430 \u0432\u0438\u043D\u044B \u0438 \u043E\u0431\u0438\u0434."
    });
  }
  if (destructivePatterns.length > 0) {
    growthZones.push({
      sphere: "communication",
      title: "\u042D\u0441\u043A\u0430\u043B\u0430\u0446\u0438\u044F: \u0434\u0430\u0432\u043B\u0435\u043D\u0438\u0435 \u043F\u0440\u043E\u0442\u0438\u0432 \u0443\u0445\u043E\u0434\u0430 \u0432 \u043F\u0430\u0443\u0437\u0443",
      description: "\u041F\u0440\u0438 \u0441\u0442\u0440\u0435\u0441\u0441\u0435 \u043E\u0434\u0438\u043D \u043F\u0430\u0440\u0442\u043D\u0451\u0440 \u0441\u0442\u0440\u0435\u043C\u0438\u0442\u0441\u044F \u043D\u0435\u043C\u0435\u0434\u043B\u0435\u043D\u043D\u043E \u0432\u0441\u0451 \u0432\u044B\u044F\u0441\u043D\u0438\u0442\u044C, \u0430 \u0432\u0442\u043E\u0440\u043E\u0439 \u0443\u0445\u043E\u0434\u0438\u0442 \u0432 \u0433\u043B\u0443\u0445\u0443\u044E \u043F\u0430\u0443\u0437\u0443, \u0443\u0441\u0438\u043B\u0438\u0432\u0430\u044F \u0442\u0440\u0435\u0432\u043E\u0433\u0443 \u043F\u0435\u0440\u0432\u043E\u0433\u043E.",
      gap: Math.round(Math.abs(p1Scales.s9 - p2Scales.s10)),
      statusLabel: "\u0422\u043E\u0447\u043A\u0430 \u0440\u0430\u0441\u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0430",
      recommendation: "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439\u0442\u0435 \u043F\u0440\u0430\u0432\u0438\u043B\u043E \u0413\u043E\u0442\u0442\u043C\u0430\u043D\u0430: \u0447\u0451\u0442\u043A\u0430\u044F \u0434\u043E\u0433\u043E\u0432\u043E\u0440\u0451\u043D\u043D\u043E\u0441\u0442\u044C \u043E 20-\u043C\u0438\u043D\u0443\u0442\u043D\u043E\u043C \u0442\u0430\u0439\u043C-\u0430\u0443\u0442\u0435 \u0441 \u0442\u043E\u0447\u043D\u044B\u043C \u043E\u0431\u0435\u0449\u0430\u043D\u0438\u0435\u043C \u0432\u0435\u0440\u043D\u0443\u0442\u044C\u0441\u044F \u043A \u0434\u0438\u0430\u043B\u043E\u0433\u0443."
    });
  }
  if (deltaBudget >= 25) {
    growthZones.push({
      sphere: "lifestyle",
      title: "\u0420\u0430\u0437\u043D\u0438\u0446\u0430 \u0432 \u0444\u0438\u043D\u0430\u043D\u0441\u043E\u0432\u043E\u043C \u043F\u043B\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0438",
      description: "\u041D\u0435\u0431\u043E\u043B\u044C\u0448\u0438\u0435 \u0440\u0430\u0437\u043B\u0438\u0447\u0438\u044F \u0432 \u0431\u0430\u043B\u0430\u043D\u0441\u0435 \u043C\u0435\u0436\u0434\u0443 \u0441\u0438\u044E\u043C\u0438\u043D\u0443\u0442\u043D\u044B\u043C\u0438 \u0440\u0430\u0434\u043E\u0441\u0442\u044F\u043C\u0438 \u0438 \u0434\u043E\u043B\u0433\u043E\u0441\u0440\u043E\u0447\u043D\u043E\u0439 \u043F\u043E\u0434\u0443\u0448\u043A\u043E\u0439 \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u0438.",
      gap: Math.round(deltaBudget),
      statusLabel: deltaBudget >= 40 ? "\u0422\u043E\u0447\u043A\u0430 \u0440\u0430\u0441\u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0430" : "\u0417\u043E\u043D\u0430 \u0441\u0438\u043D\u0435\u0440\u0433\u0438\u0438 \u0438 \u0440\u043E\u0441\u0442\u0430",
      recommendation: "\u0412\u044B\u0434\u0435\u043B\u0438\u0442\u0435 \u043D\u0435\u043F\u0440\u0438\u043A\u043E\u0441\u043D\u043E\u0432\u0435\u043D\u043D\u044B\u0439 \u043B\u0438\u0447\u043D\u044B\u0439 \u0431\u044E\u0434\u0436\u0435\u0442 \u0434\u043B\u044F \u043A\u0430\u0436\u0434\u043E\u0433\u043E \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430 \u0431\u0435\u0437 \u043E\u0442\u0447\u0451\u0442\u0430 \u043F\u043E \u0442\u0440\u0430\u0442\u0430\u043C."
    });
  }
  if (growthZones.length === 0) {
    growthZones.push({
      sphere: "communication",
      title: "\u0421\u043F\u043E\u043D\u0442\u0430\u043D\u043D\u044B\u0435 \u0440\u0438\u0442\u0443\u0430\u043B\u044B \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F",
      description: "\u0414\u043B\u044F \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0430\u043D\u0438\u044F \u044F\u0440\u043A\u043E\u0441\u0442\u0438 \u0447\u0443\u0432\u0441\u0442\u0432 \u043F\u043E\u043B\u0435\u0437\u043D\u043E \u0440\u0435\u0433\u0443\u043B\u044F\u0440\u043D\u043E \u0432\u0432\u043E\u0434\u0438\u0442\u044C \u043D\u043E\u0432\u044B\u0435 \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u043D\u044B\u0435 \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u0438 \u0438 \u0432\u043F\u0435\u0447\u0430\u0442\u043B\u0435\u043D\u0438\u044F.",
      gap: 15,
      statusLabel: "\u0417\u043E\u043D\u0430 \u0441\u0438\u043D\u0435\u0440\u0433\u0438\u0438",
      recommendation: "\u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0440\u0435\u0433\u0443\u043B\u044F\u0440\u043D\u0443\u044E \u043F\u0440\u0430\u043A\u0442\u0438\u043A\u0443 \xAB\u0421\u0432\u0438\u0434\u0430\u043D\u0438\u0435-\u0441\u044E\u0440\u043F\u0440\u0438\u0437\xBB \u0440\u0430\u0437 \u0432 \u0434\u0432\u0435 \u043D\u0435\u0434\u0435\u043B\u0438."
    });
  }
  return {
    radar,
    overallScore,
    archetype: {
      title: matchedArchetype.title,
      description: matchedArchetype.desc,
      leadSpheres: leadKeys
    },
    synergyPoints,
    growthZones,
    destructivePatternsDetected: destructivePatterns
  };
}

// src/server/modules/tests/tests.service.ts
init_storageService();
var isProd7 = () => process.env.NODE_ENV === "production";
function normalizeDraftAnswersMap(raw) {
  if (!raw) return {};
  if (Array.isArray(raw)) {
    const out = {};
    for (const item of raw) {
      if (item && typeof item.questionId === "string") {
        out[item.questionId] = item.value;
      }
    }
    return out;
  }
  if (typeof raw === "object") {
    return raw;
  }
  return {};
}
var CATALOG_TEST_IDS = Object.keys(TESTS_REGISTRY);
var EXPECTED_QUESTIONS = Object.fromEntries(
  Object.entries(TESTS_REGISTRY).map(([id, def]) => [id, def.totalQuestions])
);
async function resolveTestCoupleId(userLogin) {
  const clean = (s) => s.toLowerCase().trim().replace(/^@/, "");
  const cleanLogin = clean(userLogin);
  if (!cleanLogin) return "";
  if (isSqlConfigured() && db) {
    try {
      const [u] = await db.select({ login: users.login, partnerLogin: users.partnerLogin }).from(users).where(eq10(users.login, cleanLogin));
      if (u) {
        if (!u.partnerLogin) return clean(u.login);
        return [clean(u.login), clean(u.partnerLogin)].sort().join("_");
      }
    } catch {
      if (isProd7()) throw new DatabaseUnavailableError();
    }
  }
  const fallbackUser = await findUserByLogin(cleanLogin);
  if (!fallbackUser?.partnerLogin) return cleanLogin;
  return [cleanLogin, clean(fallbackUser.partnerLogin)].sort().join("_");
}
async function atomicSubmitTestAnswers(testId, coupleId, userLogin, answers) {
  const isProd9 = process.env.NODE_ENV === "production";
  if (isProd9 && (!isSqlConfigured() || !db)) {
    throw new DatabaseUnavailableError();
  }
  const testDef = TESTS_REGISTRY[testId];
  if (!testDef) {
    throw new Error(`Unknown testId: ${testId}`);
  }
  if (answers.length !== testDef.totalQuestions) {
    const missing = testDef.totalQuestions - answers.length;
    throw new Error(
      `ValidationFailed: Expected ${testDef.totalQuestions} answers for "${testDef.title}", got ${answers.length}. Missing ${missing} question(s).`
    );
  }
  if (isSqlConfigured() && db) {
    return await db.transaction(async (tx) => {
      const [u] = await tx.select().from(users).where(eq10(users.login, userLogin));
      const userId = u ? u.id : userLogin;
      let session = await tx.select().from(testSessions).where(
        and6(
          eq10(testSessions.coupleId, coupleId),
          eq10(testSessions.testId, testId),
          eq10(testSessions.status, "in_progress")
        )
      ).limit(1);
      if (!session.length) {
        const newSessionId = crypto12.randomUUID();
        const [created] = await tx.insert(testSessions).values({
          id: newSessionId,
          testId,
          coupleId,
          testClass: "couple",
          status: "in_progress"
        }).returning();
        session = [created];
      }
      const sessionId2 = session[0].id;
      await tx.delete(testAnswers).where(
        and6(eq10(testAnswers.sessionId, sessionId2), eq10(testAnswers.userId, userId))
      );
      const answerRecords = answers.map((a) => ({
        id: crypto12.randomUUID(),
        sessionId: sessionId2,
        userId,
        questionId: a.questionId,
        selectedValue: String(a.value),
        scaleId: a.scaleId ?? null,
        weight: "1.00",
        reactionTimeMs: a.reactionTimeMs ?? null,
        toggleCount: a.toggleCount ?? 0,
        targetType: a.targetType ?? "self",
        rawPayload: a.rawPayload ?? null
      }));
      await tx.insert(testAnswers).values(answerRecords);
      await tx.delete(testDrafts).where(
        and6(eq10(testDrafts.userId, userId), eq10(testDrafts.testId, testId))
      );
      await _recalculateUserProfile(tx, coupleId, userId, testId, sessionId2);
      await tx.update(testSessions).set({ status: "completed", completedAt: /* @__PURE__ */ new Date() }).where(eq10(testSessions.id, sessionId2));
      const triggerResult = await _triggerCoupleReportIfReady(tx, coupleId, userId);
      return {
        status: "completed",
        testId,
        userId,
        sessionId: sessionId2,
        answersCount: answers.length,
        harmonyState: triggerResult
      };
    });
  }
  const cleanLogin = userLogin.toLowerCase().trim().replace(/^@/, "");
  const store = readEmergencyFile();
  if (!store.testSessions) store.testSessions = [];
  if (!store.testAnswers) store.testAnswers = [];
  if (!store.userPsychProfiles) store.userPsychProfiles = {};
  if (!store.coupleReports) store.coupleReports = {};
  if (!store.testDrafts) store.testDrafts = {};
  const sessionId = crypto12.randomUUID();
  const nowIso = (/* @__PURE__ */ new Date()).toISOString();
  store.testSessions.push({
    id: sessionId,
    testId,
    coupleId,
    testClass: "couple",
    status: "completed",
    completedAt: nowIso
  });
  const existingSessionIds = new Set(
    store.testSessions.filter((s) => s.coupleId === coupleId && s.testId === testId).map((s) => s.id)
  );
  store.testAnswers = store.testAnswers.filter(
    (a) => !(a.userId === cleanLogin && existingSessionIds.has(a.sessionId))
  );
  for (const a of answers) {
    store.testAnswers.push({
      id: crypto12.randomUUID(),
      sessionId,
      userId: cleanLogin,
      questionId: a.questionId,
      selectedValue: String(a.value),
      scaleId: a.scaleId ?? null,
      weight: "1.00",
      reactionTimeMs: a.reactionTimeMs ?? null,
      toggleCount: a.toggleCount ?? 0,
      targetType: a.targetType ?? "self",
      rawPayload: a.rawPayload ?? null
    });
  }
  delete store.testDrafts[`${cleanLogin}:${testId}`];
  const myCoupleSessions = new Set(
    store.testSessions.filter((s) => s.coupleId === coupleId && s.status === "completed").map((s) => s.id)
  );
  const myAllAnswers = store.testAnswers.filter((a) => a.userId === cleanLogin && myCoupleSessions.has(a.sessionId));
  const profile = calculateIndividualVector(myAllAnswers);
  store.userPsychProfiles[cleanLogin] = {
    userId: cleanLogin,
    coupleId,
    sessionId,
    traitScores: profile.traitScores,
    dominantVectors: profile.dominantVectors,
    eSafety: String(profile.eSafety),
    aAutonomy: String(profile.aAutonomy),
    cCloseness: String(profile.cCloseness),
    rRepair: String(profile.rRepair),
    vFuture: String(profile.vFuture),
    consistencyScore: String(profile.consistencyScore),
    updatedAt: nowIso
  };
  let harmonyState = {
    state: "PARTNER_PENDING"
  };
  const coupleUser = await findUserByLogin(cleanLogin);
  const partnerLogin = coupleUser?.partnerLogin?.toLowerCase().trim().replace(/^@/, "");
  if (partnerLogin) {
    const myCompletedIds = new Set(
      store.testSessions.filter((s) => s.coupleId === coupleId && s.status === "completed").filter((s) => store.testAnswers.some((a) => a.sessionId === s.id && a.userId === cleanLogin)).map((s) => s.testId)
    );
    const partnerCompletedIds = new Set(
      store.testSessions.filter((s) => s.coupleId === coupleId && s.status === "completed").filter((s) => store.testAnswers.some((a) => a.sessionId === s.id && a.userId === partnerLogin)).map((s) => s.testId)
    );
    const p1Done = CATALOG_TEST_IDS.every((id) => myCompletedIds.has(id));
    const p2Done = CATALOG_TEST_IDS.every((id) => partnerCompletedIds.has(id));
    if (p1Done && p2Done) {
      const p1Scales = store.userPsychProfiles[cleanLogin]?.traitScores;
      const p2Scales = store.userPsychProfiles[partnerLogin]?.traitScores;
      if (p1Scales?.s1 != null && p2Scales?.s1 != null) {
        const matrixResult = calculateCoupleMatrix(p1Scales, p2Scales);
        store.coupleReports[coupleId] = {
          id: crypto12.randomUUID(),
          coupleId,
          radarMetrics: matrixResult.radar,
          archetypeTitle: matrixResult.archetype.title,
          archetypeDescription: matrixResult.archetype.description,
          leadSpheres: matrixResult.archetype.leadSpheres,
          synergyPoints: matrixResult.synergyPoints,
          growthZones: matrixResult.growthZones,
          blindSpots: matrixResult.destructivePatternsDetected,
          calculatedAt: nowIso
        };
        harmonyState = { state: "REPORT_GENERATED", radar: matrixResult.radar };
      } else {
        harmonyState = { state: "BOTH_COMPLETED" };
      }
    }
  }
  writeEmergencyFile(store);
  return {
    status: "completed",
    testId,
    userId: cleanLogin,
    sessionId,
    answersCount: answers.length,
    harmonyState
  };
}
async function submitTestAnswer(params) {
  const isProd9 = process.env.NODE_ENV === "production";
  if (isProd9 && (!isSqlConfigured() || !db)) {
    throw new DatabaseUnavailableError();
  }
  const testDef = TESTS_REGISTRY[params.testId];
  if (!testDef) {
    throw new Error(`Unknown testId: ${params.testId}`);
  }
  if (isSqlConfigured() && db) {
    return await db.transaction(async (tx) => {
      const [u] = await tx.select().from(users).where(eq10(users.login, params.userLogin));
      const userId = u ? u.id : params.userLogin;
      let sessionId = params.sessionId;
      if (!sessionId) {
        let session = await tx.select().from(testSessions).where(
          and6(
            eq10(testSessions.coupleId, params.coupleId),
            eq10(testSessions.testId, params.testId),
            eq10(testSessions.status, "in_progress")
          )
        ).limit(1);
        if (!session.length) {
          const newSessionId = crypto12.randomUUID();
          const [created] = await tx.insert(testSessions).values({
            id: newSessionId,
            testId: params.testId,
            coupleId: params.coupleId,
            testClass: "couple",
            status: "in_progress"
          }).returning();
          session = [created];
        }
        sessionId = session[0].id;
      }
      await tx.insert(testAnswers).values({
        id: crypto12.randomUUID(),
        sessionId,
        userId,
        questionId: params.questionId,
        selectedValue: String(params.selectedValue ?? ""),
        weight: "1.00",
        reactionTimeMs: params.reactionTimeMs ?? null,
        toggleCount: params.toggleCount ?? 0,
        targetType: params.targetType ?? "self",
        rawPayload: params.rawPayload ?? null
      }).onConflictDoUpdate({
        target: [testAnswers.sessionId, testAnswers.userId, testAnswers.questionId],
        set: {
          selectedValue: String(params.selectedValue ?? ""),
          reactionTimeMs: params.reactionTimeMs ?? null,
          toggleCount: params.toggleCount ?? 0,
          targetType: params.targetType ?? "self",
          rawPayload: params.rawPayload ?? null
        }
      });
      return {
        status: "answer_recorded",
        testId: params.testId,
        userId,
        sessionId,
        questionId: params.questionId
      };
    });
  }
  return { status: "recorded_locally", testId: params.testId, message: "Dev mode: no DB" };
}
async function saveTestDraft(userLogin, testId, currentQuestionIndex, answers) {
  const normalizedAnswers = normalizeDraftAnswersMap(answers);
  if (!isSqlConfigured() || !db) {
    if (isProd7()) throw new DatabaseUnavailableError();
    const cleanLogin = userLogin.toLowerCase().trim().replace(/^@/, "");
    const store = readEmergencyFile();
    if (!store.testDrafts) store.testDrafts = {};
    store.testDrafts[`${cleanLogin}:${testId}`] = {
      userId: cleanLogin,
      testId,
      currentQuestionIndex,
      answers: normalizedAnswers,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    writeEmergencyFile(store);
    return { status: "saved", testId, currentQuestionIndex };
  }
  const [u] = await db.select().from(users).where(eq10(users.login, userLogin));
  const userId = u ? u.id : userLogin;
  await db.insert(testDrafts).values({
    userId,
    testId,
    currentQuestionIndex,
    answers: normalizedAnswers
  }).onConflictDoUpdate({
    target: [testDrafts.userId, testDrafts.testId],
    set: {
      currentQuestionIndex,
      answers: normalizedAnswers,
      updatedAt: /* @__PURE__ */ new Date()
    }
  });
  return { status: "saved", testId, currentQuestionIndex };
}
async function getTestDraft(userLogin, testId) {
  if (!isSqlConfigured() || !db) {
    if (isProd7()) return null;
    const cleanLogin = userLogin.toLowerCase().trim().replace(/^@/, "");
    const store = readEmergencyFile();
    const draft2 = store.testDrafts?.[`${cleanLogin}:${testId}`];
    if (!draft2) return null;
    return { ...draft2, answers: normalizeDraftAnswersMap(draft2.answers) };
  }
  const [u] = await db.select().from(users).where(eq10(users.login, userLogin));
  const userId = u ? u.id : userLogin;
  const [draft] = await db.select().from(testDrafts).where(and6(eq10(testDrafts.userId, userId), eq10(testDrafts.testId, testId))).limit(1);
  if (!draft) return null;
  return {
    ...draft,
    answers: normalizeDraftAnswersMap(draft.answers)
  };
}
async function clearTestDraft(userLogin, testId) {
  if (!isSqlConfigured() || !db) {
    if (isProd7()) throw new DatabaseUnavailableError();
    const cleanLogin = userLogin.toLowerCase().trim().replace(/^@/, "");
    const store = readEmergencyFile();
    if (store.testDrafts) {
      delete store.testDrafts[`${cleanLogin}:${testId}`];
      writeEmergencyFile(store);
    }
    return { status: "cleared", testId };
  }
  const [u] = await db.select().from(users).where(eq10(users.login, userLogin));
  const userId = u ? u.id : userLogin;
  await db.delete(testDrafts).where(
    and6(eq10(testDrafts.userId, userId), eq10(testDrafts.testId, testId))
  );
  return { status: "cleared", testId };
}
async function getTestsStatusForUser(userLogin) {
  const cleanLogin = userLogin.toLowerCase().trim().replace(/^@/, "");
  if (!isSqlConfigured() || !db) {
    if (isProd7()) {
      return CATALOG_TEST_IDS.map((testId) => ({
        testId,
        isCompletedByMe: false,
        isCompletedByPartner: false
      }));
    }
    const store = readEmergencyFile();
    const u2 = await findUserByLogin(cleanLogin);
    const partnerLogin = u2?.partnerLogin?.toLowerCase().trim().replace(/^@/, "");
    const coupleId2 = await resolveTestCoupleId(cleanLogin);
    const sessions = (store.testSessions || []).filter(
      (s) => s.status === "completed" && s.coupleId === coupleId2
    );
    const answers = store.testAnswers || [];
    const mySet2 = new Set(
      sessions.filter((s) => answers.some((a) => a.sessionId === s.id && a.userId === cleanLogin)).map((s) => s.testId)
    );
    const partnerSet2 = new Set(
      partnerLogin ? sessions.filter((s) => answers.some((a) => a.sessionId === s.id && a.userId === partnerLogin)).map((s) => s.testId) : []
    );
    return CATALOG_TEST_IDS.map((testId) => ({
      testId,
      isCompletedByMe: mySet2.has(testId),
      isCompletedByPartner: partnerSet2.has(testId)
    }));
  }
  const [u] = await db.select().from(users).where(eq10(users.login, userLogin));
  if (!u) return [];
  const userId = u.id;
  if (!u.partnerLogin) {
    const soloCompleted = await db.selectDistinct({ testId: testSessions.testId }).from(testSessions).innerJoin(testAnswers, eq10(testAnswers.sessionId, testSessions.id)).where(eq10(testAnswers.userId, userId));
    const soloSet = new Set(soloCompleted.map((r) => r.testId));
    return CATALOG_TEST_IDS.map((testId) => ({
      testId,
      isCompletedByMe: soloSet.has(testId),
      isCompletedByPartner: false
    }));
  }
  const [partner] = await db.select({ id: users.id }).from(users).where(eq10(users.login, u.partnerLogin));
  const partnerId = partner?.id;
  if (!partnerId) {
    return CATALOG_TEST_IDS.map((testId) => ({
      testId,
      isCompletedByMe: false,
      isCompletedByPartner: false
    }));
  }
  const coupleId = await resolveTestCoupleId(userLogin);
  const myCompleted = await db.selectDistinct({ testId: testSessions.testId }).from(testSessions).innerJoin(testAnswers, eq10(testAnswers.sessionId, testSessions.id)).where(
    and6(
      eq10(testAnswers.userId, userId),
      eq10(testSessions.status, "completed"),
      eq10(testSessions.coupleId, coupleId)
    )
  );
  const partnerCompleted = await db.selectDistinct({ testId: testSessions.testId }).from(testSessions).innerJoin(testAnswers, eq10(testAnswers.sessionId, testSessions.id)).where(
    and6(
      eq10(testAnswers.userId, partnerId),
      eq10(testSessions.status, "completed"),
      eq10(testSessions.coupleId, coupleId)
    )
  );
  const mySet = new Set(myCompleted.map((r) => r.testId));
  const partnerSet = new Set(partnerCompleted.map((r) => r.testId));
  return CATALOG_TEST_IDS.map((testId) => ({
    testId,
    isCompletedByMe: mySet.has(testId),
    isCompletedByPartner: partnerSet.has(testId)
  }));
}
async function _recalculateUserProfile(tx, coupleId, userId, testId, sessionId) {
  const rows = await tx.select({
    answers: testAnswers
  }).from(testAnswers).innerJoin(testSessions, eq10(testAnswers.sessionId, testSessions.id)).where(and6(eq10(testAnswers.userId, userId), eq10(testSessions.coupleId, coupleId)));
  if (!rows.length) return;
  const rawForEngine = rows.map((r) => ({
    questionId: r.answers.questionId,
    selectedValue: r.answers.selectedValue,
    weight: r.answers.weight,
    reactionTimeMs: r.answers.reactionTimeMs,
    toggleCount: r.answers.toggleCount,
    targetType: r.answers.targetType,
    rawPayload: r.answers.rawPayload
  }));
  const profile = calculateIndividualVector(rawForEngine);
  await tx.insert(userPsychProfiles).values({
    userId,
    coupleId,
    sessionId,
    traitScores: profile.traitScores,
    dominantVectors: profile.dominantVectors,
    eSafety: String(profile.eSafety),
    aAutonomy: String(profile.aAutonomy),
    cCloseness: String(profile.cCloseness),
    rRepair: String(profile.rRepair),
    vFuture: String(profile.vFuture),
    consistencyScore: String(profile.consistencyScore),
    rawResponses: rawForEngine,
    updatedAt: /* @__PURE__ */ new Date()
  }).onConflictDoUpdate({
    target: [userPsychProfiles.userId],
    set: {
      traitScores: profile.traitScores,
      dominantVectors: profile.dominantVectors,
      eSafety: String(profile.eSafety),
      aAutonomy: String(profile.aAutonomy),
      cCloseness: String(profile.cCloseness),
      rRepair: String(profile.rRepair),
      vFuture: String(profile.vFuture),
      consistencyScore: String(profile.consistencyScore),
      rawResponses: rawForEngine,
      updatedAt: /* @__PURE__ */ new Date()
    }
  });
}
async function _triggerCoupleReportIfReady(tx, coupleId, userId) {
  if (!tx || !coupleId || !userId) {
    return { state: "PARTNER_PENDING" };
  }
  const tests = await tx.selectDistinct({ testId: testSessions.testId, userId: testAnswers.userId }).from(testSessions).innerJoin(testAnswers, eq10(testAnswers.sessionId, testSessions.id)).where(and6(eq10(testSessions.coupleId, coupleId), eq10(testSessions.status, "completed")));
  const completedByUser = /* @__PURE__ */ new Map();
  for (const row of tests) {
    const { testId, userId: uId } = row;
    if (!completedByUser.has(uId)) completedByUser.set(uId, /* @__PURE__ */ new Set());
    completedByUser.get(uId).add(testId);
  }
  const allTestIds = CATALOG_TEST_IDS;
  const userIds = Array.from(completedByUser.keys());
  if (userIds.length < 2) {
    return { state: "PARTNER_PENDING" };
  }
  const [user1Tests, user2Tests] = [completedByUser.get(userIds[0]), completedByUser.get(userIds[1])];
  const user1Complete = allTestIds.every((t) => user1Tests?.has(t));
  const user2Complete = allTestIds.every((t) => user2Tests?.has(t));
  if (!user1Complete || !user2Complete) {
    return { state: "PARTNER_PENDING" };
  }
  const [profile1, profile2] = await Promise.all([
    tx.select().from(userPsychProfiles).where(eq10(userPsychProfiles.userId, userIds[0])).limit(1),
    tx.select().from(userPsychProfiles).where(eq10(userPsychProfiles.userId, userIds[1])).limit(1)
  ]);
  const scales1 = profile1[0]?.traitScores;
  const scales2 = profile2[0]?.traitScores;
  if (!scales1 || !scales2 || scales1.s1 == null || scales2.s1 == null) {
    return { state: "BOTH_COMPLETED" };
  }
  const matrixResult = calculateCoupleMatrix(scales1, scales2);
  const toPercent = (v) => Math.round(Math.min(100, Math.max(0, v ?? 50)));
  const bigFive = (s) => ({
    extraversion: toPercent(s.s23),
    agreeableness: toPercent(s.s5),
    conscientiousness: toPercent(s.s21),
    emotionalStability: toPercent(s.s12),
    openness: toPercent(s.s24)
  });
  const reportValues = {
    coupleId,
    sessionId: "",
    radarMetrics: matrixResult.radar,
    radarTrust: String(matrixResult.radar.trust),
    radarCloseness: String(matrixResult.radar.closeness),
    radarCommunication: String(matrixResult.radar.communication),
    radarIntimacy: String(matrixResult.radar.intimacy),
    radarValues: String(matrixResult.radar.values),
    radarLifestyle: String(matrixResult.radar.lifestyle),
    archetypeTitle: matrixResult.archetype.title,
    archetypeDescription: matrixResult.archetype.description,
    leadSpheres: matrixResult.archetype.leadSpheres,
    synergyPoints: matrixResult.synergyPoints,
    growthZones: matrixResult.growthZones,
    blindSpots: matrixResult.destructivePatternsDetected,
    personalityTypes: { partner1: bigFive(scales1), partner2: bigFive(scales2) },
    calculatedAt: /* @__PURE__ */ new Date()
  };
  await tx.insert(coupleReports).values({
    ...reportValues,
    id: crypto12.randomUUID(),
    createdAt: /* @__PURE__ */ new Date()
  }).onConflictDoUpdate({
    target: [coupleReports.coupleId],
    set: reportValues
  });
  return { state: "REPORT_GENERATED", radar: matrixResult.radar };
}

// src/server/modules/analytics/analytics.service.ts
async function fetchAiInsights(coupleId) {
  if (!isSqlConfigured() || !db) {
    return [];
  }
  const insights = await db.select().from(aiInsights).where(eq11(aiInsights.coupleId, coupleId)).orderBy(desc2(aiInsights.createdAt)).limit(10);
  return insights;
}
async function getUserPsychProfiles(coupleId) {
  if (!isSqlConfigured() || !db) {
    return [];
  }
  const profiles = await db.select().from(userPsychProfiles).where(eq11(userPsychProfiles.coupleId, coupleId));
  return profiles;
}
async function getDetailedCoupleAnalytics(coupleId, currentUserIdOrLogin) {
  if (!coupleId || !isSqlConfigured() || !db) {
    return {
      isCoupleReportReady: false,
      completedTestsCount: 0,
      totalTestsCount: CATALOG_TEST_IDS.length,
      waitingFor: null,
      userProfile: null,
      coupleReport: null,
      archetype: null,
      overallMatchPercentage: null,
      profiles: []
    };
  }
  const [couple] = await db.select().from(couples).where(eq11(couples.id, coupleId)).limit(1);
  const profiles = await db.select().from(userPsychProfiles).where(eq11(userPsychProfiles.coupleId, coupleId));
  const [report] = await db.select().from(coupleReports).where(eq11(coupleReports.coupleId, coupleId)).limit(1);
  let currentUser;
  if (currentUserIdOrLogin) {
    const cleanTarget = currentUserIdOrLogin.toLowerCase().trim().replace(/^@/, "");
    const [found] = await db.select().from(users).where(or7(eq11(users.id, currentUserIdOrLogin.trim()), eq11(users.login, cleanTarget))).limit(1);
    currentUser = found;
  }
  let completedTestsCount = 0;
  if (currentUser) {
    const userCompletedSessions = await db.select({ testId: testSessions.testId }).from(testSessions).innerJoin(testAnswers, eq11(testAnswers.sessionId, testSessions.id)).where(
      and7(
        eq11(testSessions.coupleId, coupleId),
        eq11(testSessions.status, "completed"),
        eq11(testAnswers.userId, currentUser.id)
      )
    ).groupBy(testSessions.testId);
    completedTestsCount = userCompletedSessions.length;
  }
  let partnerUser;
  if (couple) {
    const memberIds = [couple.user1Id, couple.user2Id].filter((id) => Boolean(id));
    const coupleMembers = memberIds.length > 0 ? await db.select().from(users).where(inArray2(users.id, memberIds)) : [];
    if (currentUser?.id === couple.user1Id) {
      partnerUser = coupleMembers.find((u) => u.id === couple.user2Id);
    } else if (currentUser?.id === couple.user2Id) {
      partnerUser = coupleMembers.find((u) => u.id === couple.user1Id);
    } else {
      currentUser = coupleMembers.find((u) => u.id === couple.user1Id);
      partnerUser = coupleMembers.find((u) => u.id === couple.user2Id);
      if (currentUser && completedTestsCount === 0) {
        const userCompletedSessions = await db.select({ testId: testSessions.testId }).from(testSessions).innerJoin(testAnswers, eq11(testAnswers.sessionId, testSessions.id)).where(
          and7(
            eq11(testSessions.coupleId, coupleId),
            eq11(testSessions.status, "completed"),
            eq11(testAnswers.userId, currentUser.id)
          )
        ).groupBy(testSessions.testId);
        completedTestsCount = userCompletedSessions.length;
      }
    }
  }
  const currentUserProfile = currentUser ? profiles.find((p) => p.userId === currentUser?.id) || profiles[0] || null : profiles[0] || null;
  const partnerProfile = partnerUser ? profiles.find((p) => p.userId === partnerUser?.id) : profiles.length >= 2 ? profiles[1] : null;
  const partnerName = partnerUser?.name || partnerUser?.login || "\u041F\u0430\u0440\u0442\u043D\u0451\u0440";
  const isReady = Boolean(report && profiles.length >= 2 && partnerProfile);
  if (!isReady || !report) {
    return {
      isCoupleReportReady: false,
      completedTestsCount: completedTestsCount || (profiles.length > 0 ? 1 : 0),
      totalTestsCount: CATALOG_TEST_IDS.length,
      waitingFor: partnerProfile ? null : partnerName,
      userProfile: currentUserProfile,
      coupleReport: null,
      archetype: null,
      overallMatchPercentage: null,
      profiles
    };
  }
  const radar = report.radarMetrics || {};
  const sphereKeys = ["trust", "closeness", "communication", "values", "intimacy", "lifestyle"];
  const validScores = sphereKeys.map((k) => Number(radar[k] || 0)).filter((s) => s > 0);
  const overallMatch = validScores.length ? Math.round(validScores.reduce((a, b) => a + b, 0) / validScores.length) : 85;
  return {
    isCoupleReportReady: true,
    completedTestsCount: completedTestsCount || CATALOG_TEST_IDS.length,
    totalTestsCount: CATALOG_TEST_IDS.length,
    waitingFor: null,
    userProfile: currentUserProfile,
    coupleReport: report,
    archetype: report.archetypeTitle,
    overallMatchPercentage: overallMatch,
    profiles
  };
}

// src/server/modules/analytics/analytics.routes.ts
init_storageService();
var analyticsRouter = Router6();
function parseTrendsDays(query) {
  const period = String(query.period || "");
  if (period === "1m") return 30;
  if (period === "3m") return 90;
  if (period === "6m") return 180;
  return parseInt(String(query.days || ""), 10) || 30;
}
analyticsRouter.get("/trends/:coupleId", requireAuth, requirePairOwnership, async (req, res) => {
  try {
    const { coupleId } = req.params;
    const days = parseTrendsDays(req.query);
    const trends = await getTrends(coupleId, days);
    return res.json(trends);
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u0438\u044F \u0430\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0438 \u0442\u0440\u0435\u043D\u0434\u043E\u0432", err);
    return res.status(500).json({ error: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u043E\u043B\u0443\u0447\u0438\u0442\u044C \u0430\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0443 \u0442\u0440\u0435\u043D\u0434\u043E\u0432" });
  }
});
analyticsRouter.get("/insights/:coupleId", requireAuth, requirePairOwnership, async (req, res) => {
  try {
    const { coupleId } = req.params;
    const insights = await fetchAiInsights(coupleId);
    return res.json({ insights });
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u0438\u044F \u0438\u043D\u0441\u0430\u0439\u0442\u043E\u0432 \u0418\u0418", err);
    return res.status(500).json({ error: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u043E\u043B\u0443\u0447\u0438\u0442\u044C \u0438\u043D\u0441\u0430\u0439\u0442\u044B" });
  }
});
analyticsRouter.post("/insights/generate", requireAuth, requirePairOwnership, async (req, res) => {
  try {
    const userLogin = req.user?.login;
    if (!userLogin) {
      return res.status(401).json({ error: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F" });
    }
    let resolvedCoupleId = req.couple?.id || (req.body?.coupleId ? String(req.body.coupleId) : void 0);
    if (!resolvedCoupleId) {
      const user = await findUserByLogin(userLogin);
      resolvedCoupleId = getPairKey(userLogin, user?.partnerLogin || null);
    }
    const contextData = {
      p1Name: req.body?.p1Name || "\u041F\u0430\u0440\u0442\u043D\u0451\u0440 1",
      p2Name: req.body?.p2Name || "\u041F\u0430\u0440\u0442\u043D\u0451\u0440 2",
      ...req.body?.contextData || {}
    };
    const insight = await generateWeeklyInsight(resolvedCoupleId, contextData);
    return res.json({ insight });
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0433\u0435\u043D\u0435\u0440\u0430\u0446\u0438\u0438 \u043D\u0435\u0434\u0435\u043B\u044C\u043D\u043E\u0433\u043E \u0438\u043D\u0441\u0430\u0439\u0442\u0430", err);
    return res.status(500).json({ error: "\u041E\u0448\u0438\u0431\u043A\u0430 \u0433\u0435\u043D\u0435\u0440\u0430\u0446\u0438\u0438 \u0438\u043D\u0441\u0430\u0439\u0442\u0430" });
  }
});
analyticsRouter.get("/couple-report/:coupleId", requireAuth, requirePairOwnership, async (req, res, next) => {
  try {
    const { coupleId } = req.params;
    const result = await getDetailedCoupleAnalytics(coupleId, req.user?.login);
    return res.json(result);
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u0438\u044F couple-report", err);
    return res.status(500).json({ error: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u043E\u043B\u0443\u0447\u0438\u0442\u044C \u043E\u0442\u0447\u0435\u0442 \u043F\u0430\u0440\u044B" });
  }
});
analyticsRouter.get("/detailed/:coupleId", requireAuth, requirePairOwnership, async (req, res, next) => {
  try {
    const { coupleId } = req.params;
    const result = await getDetailedCoupleAnalytics(coupleId, req.user?.login);
    return res.json(result);
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u0438\u044F detailed analytics", err);
    return res.status(500).json({ error: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u043E\u043B\u0443\u0447\u0438\u0442\u044C \u0434\u0435\u0442\u0430\u043B\u044C\u043D\u0443\u044E \u0430\u043D\u0430\u043B\u0438\u0442\u0438\u043A\u0443" });
  }
});
analyticsRouter.get("/psych-profiles/:coupleId", requireAuth, requirePairOwnership, async (req, res, next) => {
  try {
    const { coupleId } = req.params;
    const profiles = await getUserPsychProfiles(coupleId);
    return res.json({ profiles });
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u0438\u044F psych-profiles", err);
    return res.status(500).json({ error: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u043E\u043B\u0443\u0447\u0438\u0442\u044C \u043F\u0440\u043E\u0444\u0438\u043B\u0438" });
  }
});

// src/server/modules/photos/photos.routes.ts
import { Router as Router7 } from "express";
import multer from "multer";

// src/server/services/photoStorage.ts
init_client();
init_logger();
init_storageService();
init_errors();
import crypto13 from "crypto";
var isProd8 = () => process.env.NODE_ENV === "production";
function detectMimeType(buffer) {
  if (!buffer || buffer.length < 12) return null;
  if (buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255) {
    return "image/jpeg";
  }
  if (buffer[0] === 137 && buffer[1] === 80 && buffer[2] === 78 && buffer[3] === 71) {
    return "image/png";
  }
  const isRiff = buffer.toString("ascii", 0, 4) === "RIFF";
  const isWebp = buffer.toString("ascii", 8, 12) === "WEBP";
  if (isRiff && isWebp) {
    return "image/webp";
  }
  return null;
}
var PhotoStorageService = class {
  /**
   * Сохранить фото в базу данных (BYTEA) и вернуть только метаданные
   */
  async savePhoto(input) {
    const id = input.id || crypto13.randomUUID();
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const caption = input.caption?.trim() || null;
    const width = typeof input.width === "number" ? input.width : null;
    const height = typeof input.height === "number" ? input.height : null;
    if (isProd8()) {
      if (!isSqlConfigured()) {
        throw new DatabaseUnavailableError();
      }
      try {
        const pool = createPool();
        if (!pool) throw new DatabaseUnavailableError();
        await pool.query(
          `INSERT INTO photos (id, couple_id, uploader_login, image_bytes, mime_type, caption, width, height, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())`,
          [
            id,
            input.coupleId,
            input.uploaderLogin,
            input.imageBytes,
            input.mimeType,
            caption,
            width,
            height
          ]
        );
        return {
          id,
          coupleId: input.coupleId,
          uploaderLogin: input.uploaderLogin,
          mimeType: input.mimeType,
          caption,
          width,
          height,
          createdAt: now
        };
      } catch (err) {
        logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u044F \u0444\u043E\u0442\u043E \u0432 PostgreSQL \u0432 production (fail-fast)", err, { id, coupleId: input.coupleId });
        throw new DatabaseUnavailableError();
      }
    }
    if (isSqlConfigured()) {
      try {
        const pool = createPool();
        if (pool) {
          await pool.query(
            `INSERT INTO photos (id, couple_id, uploader_login, image_bytes, mime_type, caption, width, height, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())`,
            [
              id,
              input.coupleId,
              input.uploaderLogin,
              input.imageBytes,
              input.mimeType,
              caption,
              width,
              height
            ]
          );
        }
      } catch (err) {
        logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u044F \u0444\u043E\u0442\u043E \u0432 PostgreSQL, fallback \u043D\u0430 JSON", err, { id, coupleId: input.coupleId });
      }
    }
    try {
      const store = readEmergencyFile();
      if (!store.photos) store.photos = [];
      store.photos.unshift({
        id,
        coupleId: input.coupleId,
        uploaderLogin: input.uploaderLogin,
        mimeType: input.mimeType,
        caption,
        width,
        height,
        createdAt: now,
        base64: input.imageBytes.toString("base64")
      });
      if (store.photos.length > 50) {
        store.photos = store.photos.slice(0, 50);
      }
      writeEmergencyFile(store);
    } catch (err) {
      logger.warn("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u043F\u0438\u0441\u0430\u0442\u044C \u0444\u043E\u0442\u043E \u0432 \u0430\u0432\u0430\u0440\u0438\u0439\u043D\u044B\u0439 JSON-\u0444\u0430\u0439\u043B:", void 0, err);
    }
    return {
      id,
      coupleId: input.coupleId,
      uploaderLogin: input.uploaderLogin,
      mimeType: input.mimeType,
      caption,
      width,
      height,
      createdAt: now
    };
  }
  /**
   * Получить список метаданных фото для пары (БЕЗ байтов)
   */
  async listPhotos(coupleId, limit = 100, offset = 0) {
    const safeLimit = Math.min(Math.max(1, limit), 100);
    const safeOffset = Math.max(0, offset);
    if (isProd8()) {
      if (!isSqlConfigured()) {
        throw new DatabaseUnavailableError();
      }
      try {
        const pool = createPool();
        if (!pool) throw new DatabaseUnavailableError();
        const res = await pool.query(
          `SELECT id, couple_id as "coupleId", uploader_login as "uploaderLogin",
                  mime_type as "mimeType", caption, width, height, created_at as "createdAt"
           FROM photos
           WHERE couple_id = $1
           ORDER BY created_at DESC
           LIMIT $2 OFFSET $3`,
          [coupleId, safeLimit, safeOffset]
        );
        return res.rows.map((r) => ({
          id: r.id,
          coupleId: r.coupleId,
          uploaderLogin: r.uploaderLogin,
          mimeType: r.mimeType,
          caption: r.caption,
          width: r.width,
          height: r.height,
          createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt)
        }));
      } catch (err) {
        logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438 \u0441\u043F\u0438\u0441\u043A\u0430 \u0444\u043E\u0442\u043E \u0438\u0437 PostgreSQL \u0432 production (fail-fast)", err, { coupleId });
        throw new DatabaseUnavailableError();
      }
    }
    if (isSqlConfigured()) {
      try {
        const pool = createPool();
        if (pool) {
          const res = await pool.query(
            `SELECT id, couple_id as "coupleId", uploader_login as "uploaderLogin", 
                    mime_type as "mimeType", caption, width, height, created_at as "createdAt"
             FROM photos
             WHERE couple_id = $1
             ORDER BY created_at DESC
             LIMIT $2 OFFSET $3`,
            [coupleId, safeLimit, safeOffset]
          );
          return res.rows.map((r) => ({
            id: r.id,
            coupleId: r.coupleId,
            uploaderLogin: r.uploaderLogin,
            mimeType: r.mimeType,
            caption: r.caption,
            width: r.width,
            height: r.height,
            createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt)
          }));
        }
      } catch (err) {
        logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438 \u0441\u043F\u0438\u0441\u043A\u0430 \u0444\u043E\u0442\u043E \u0438\u0437 PostgreSQL, fallback \u043D\u0430 JSON", err, { coupleId });
      }
    }
    try {
      const store = readEmergencyFile();
      const couplePhotos = (store.photos || []).filter((p) => p.coupleId === coupleId).slice(safeOffset, safeOffset + safeLimit).map((p) => ({
        id: p.id,
        coupleId: p.coupleId,
        uploaderLogin: p.uploaderLogin,
        mimeType: p.mimeType,
        caption: p.caption || null,
        width: p.width || null,
        height: p.height || null,
        createdAt: p.createdAt
      }));
      return couplePhotos;
    } catch {
      return [];
    }
  }
  /**
   * Получить метаданные одного фото (без байтов)
   */
  async getPhotoById(id) {
    if (isProd8()) {
      if (!isSqlConfigured()) {
        throw new DatabaseUnavailableError();
      }
      try {
        const pool = createPool();
        if (!pool) throw new DatabaseUnavailableError();
        const res = await pool.query(
          `SELECT id, couple_id as "coupleId", uploader_login as "uploaderLogin",
                  mime_type as "mimeType", caption, width, height, created_at as "createdAt"
           FROM photos
           WHERE id = $1
           LIMIT 1`,
          [id]
        );
        if (res.rows.length > 0) {
          const r = res.rows[0];
          return {
            id: r.id,
            coupleId: r.coupleId,
            uploaderLogin: r.uploaderLogin,
            mimeType: r.mimeType,
            caption: r.caption,
            width: r.width,
            height: r.height,
            createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt)
          };
        }
        return null;
      } catch (err) {
        logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u043F\u043E\u0438\u0441\u043A\u0430 \u0444\u043E\u0442\u043E \u0432 PostgreSQL \u0432 production (fail-fast)", err, { id });
        throw new DatabaseUnavailableError();
      }
    }
    if (isSqlConfigured()) {
      try {
        const pool = createPool();
        if (pool) {
          const res = await pool.query(
            `SELECT id, couple_id as "coupleId", uploader_login as "uploaderLogin", 
                    mime_type as "mimeType", caption, width, height, created_at as "createdAt"
             FROM photos
             WHERE id = $1
             LIMIT 1`,
            [id]
          );
          if (res.rows.length > 0) {
            const r = res.rows[0];
            return {
              id: r.id,
              coupleId: r.coupleId,
              uploaderLogin: r.uploaderLogin,
              mimeType: r.mimeType,
              caption: r.caption,
              width: r.width,
              height: r.height,
              createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt)
            };
          }
        }
      } catch (err) {
        logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u043F\u043E\u0438\u0441\u043A\u0430 \u0444\u043E\u0442\u043E \u0432 PostgreSQL", err, { id });
      }
    }
    try {
      const store = readEmergencyFile();
      const found = (store.photos || []).find((p) => p.id === id);
      if (found) {
        return {
          id: found.id,
          coupleId: found.coupleId,
          uploaderLogin: found.uploaderLogin,
          mimeType: found.mimeType,
          caption: found.caption || null,
          width: found.width || null,
          height: found.height || null,
          createdAt: found.createdAt
        };
      }
    } catch {
    }
    return null;
  }
  /**
   * Получить бинарные данные (Buffer) фото и MIME-тип
   */
  async getPhotoBytes(id) {
    if (isProd8()) {
      if (!isSqlConfigured()) {
        throw new DatabaseUnavailableError();
      }
      try {
        const pool = createPool();
        if (!pool) throw new DatabaseUnavailableError();
        const res = await pool.query(
          `SELECT id, couple_id as "coupleId", uploader_login as "uploaderLogin",
                  image_bytes as "imageBytes", mime_type as "mimeType"
           FROM photos
           WHERE id = $1
           LIMIT 1`,
          [id]
        );
        if (res.rows.length > 0) {
          const r = res.rows[0];
          const buffer = Buffer.isBuffer(r.imageBytes) ? r.imageBytes : Buffer.from(r.imageBytes);
          return {
            buffer,
            mimeType: r.mimeType,
            coupleId: r.coupleId,
            uploaderLogin: r.uploaderLogin
          };
        }
        return null;
      } catch (err) {
        logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0447\u0442\u0435\u043D\u0438\u044F \u0431\u0438\u043D\u0430\u0440\u043D\u044B\u0445 \u0434\u0430\u043D\u043D\u044B\u0445 \u0444\u043E\u0442\u043E \u0438\u0437 PostgreSQL \u0432 production (fail-fast)", err, { id });
        throw new DatabaseUnavailableError();
      }
    }
    if (isSqlConfigured()) {
      try {
        const pool = createPool();
        if (pool) {
          const res = await pool.query(
            `SELECT id, couple_id as "coupleId", uploader_login as "uploaderLogin", 
                    image_bytes as "imageBytes", mime_type as "mimeType"
             FROM photos
             WHERE id = $1
             LIMIT 1`,
            [id]
          );
          if (res.rows.length > 0) {
            const r = res.rows[0];
            const buffer = Buffer.isBuffer(r.imageBytes) ? r.imageBytes : Buffer.from(r.imageBytes);
            return {
              buffer,
              mimeType: r.mimeType,
              coupleId: r.coupleId,
              uploaderLogin: r.uploaderLogin
            };
          }
        }
      } catch (err) {
        logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0447\u0442\u0435\u043D\u0438\u044F \u0431\u0438\u043D\u0430\u0440\u043D\u044B\u0445 \u0434\u0430\u043D\u043D\u044B\u0445 \u0444\u043E\u0442\u043E \u0438\u0437 PostgreSQL", err, { id });
      }
    }
    try {
      const store = readEmergencyFile();
      const found = (store.photos || []).find((p) => p.id === id);
      if (found && found.base64) {
        return {
          buffer: Buffer.from(found.base64, "base64"),
          mimeType: found.mimeType,
          coupleId: found.coupleId,
          uploaderLogin: found.uploaderLogin
        };
      }
    } catch {
    }
    return null;
  }
  /**
   * Удалить фото
   */
  async deletePhoto(id) {
    if (isProd8()) {
      if (!isSqlConfigured()) {
        throw new DatabaseUnavailableError();
      }
      try {
        const pool = createPool();
        if (!pool) throw new DatabaseUnavailableError();
        const res = await pool.query(`DELETE FROM photos WHERE id = $1`, [id]);
        return (res.rowCount ?? 0) > 0;
      } catch (err) {
        logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0443\u0434\u0430\u043B\u0435\u043D\u0438\u044F \u0444\u043E\u0442\u043E \u0438\u0437 PostgreSQL \u0432 production (fail-fast)", err, { id });
        throw new DatabaseUnavailableError();
      }
    }
    let deleted = false;
    if (isSqlConfigured()) {
      try {
        const pool = createPool();
        if (pool) {
          const res = await pool.query(`DELETE FROM photos WHERE id = $1`, [id]);
          if ((res.rowCount ?? 0) > 0) {
            deleted = true;
          }
        }
      } catch (err) {
        logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0443\u0434\u0430\u043B\u0435\u043D\u0438\u044F \u0444\u043E\u0442\u043E \u0438\u0437 PostgreSQL", err, { id });
      }
    }
    try {
      const store = readEmergencyFile();
      if (store.photos) {
        const initialLen = store.photos.length;
        store.photos = store.photos.filter((p) => p.id !== id);
        if (store.photos.length !== initialLen) {
          writeEmergencyFile(store);
          deleted = true;
        }
      }
    } catch {
    }
    return deleted;
  }
};
var photoStorage = new PhotoStorageService();

// src/server/modules/photos/photos.routes.ts
var photoRouter = Router7();
var photoUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024
    // 5 MB
  }
});
photoRouter.post(
  "/upload",
  photoUploadLimiter,
  requireAuth,
  (req, res, next) => {
    photoUpload.single("photo")(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
          return res.status(413).json({ error: "\u0420\u0430\u0437\u043C\u0435\u0440 \u0444\u0430\u0439\u043B\u0430 \u043F\u0440\u0435\u0432\u044B\u0448\u0430\u0435\u0442 \u0434\u043E\u043F\u0443\u0441\u0442\u0438\u043C\u044B\u0439 \u043B\u0438\u043C\u0438\u0442 5 \u041C\u0411" });
        }
        return res.status(400).json({ error: err.message || "\u041E\u0448\u0438\u0431\u043A\u0430 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438 \u0444\u0430\u0439\u043B\u0430" });
      }
      next();
    });
  },
  async (req, res) => {
    try {
      const file = req.file;
      if (!file) {
        return res.status(400).json({ error: "\u0424\u0430\u0439\u043B \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F \u043D\u0435 \u043F\u0435\u0440\u0435\u0434\u0430\u043D" });
      }
      const userLogin = req.user?.login;
      if (!userLogin) {
        return res.status(401).json({ error: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F" });
      }
      const coupleId = req.body.coupleId ? String(req.body.coupleId).trim() : "";
      const caption = req.body.caption ? String(req.body.caption).trim() : void 0;
      const width = req.body.width ? parseInt(String(req.body.width), 10) : void 0;
      const height = req.body.height ? parseInt(String(req.body.height), 10) : void 0;
      if (!coupleId || !await isUserAuthorizedForCouple(coupleId, userLogin)) {
        logger.security("\u041E\u0442\u043A\u0430\u0437 \u0432 \u0434\u043E\u0441\u0442\u0443\u043F\u0435: \u043F\u043E\u043F\u044B\u0442\u043A\u0430 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438 \u0444\u043E\u0442\u043E \u0432 \u0447\u0443\u0436\u0443\u044E \u043F\u0430\u0440\u0443 (IDOR)", {
          userLogin,
          coupleId,
          ip: req.ip
        });
        return res.status(403).json({ error: "\u0414\u043E\u0441\u0442\u0443\u043F \u0437\u0430\u043F\u0440\u0435\u0449\u0451\u043D: \u0432\u044B \u043D\u0435 \u0441\u043E\u0441\u0442\u043E\u0438\u0442\u0435 \u0432 \u044D\u0442\u043E\u0439 \u043F\u0430\u0440\u0435" });
      }
      const detectedMime = detectMimeType(file.buffer);
      if (!detectedMime) {
        return res.status(400).json({
          error: "\u041D\u0435\u0434\u043E\u043F\u0443\u0441\u0442\u0438\u043C\u044B\u0439 \u0444\u043E\u0440\u043C\u0430\u0442 \u0444\u0430\u0439\u043B\u0430. \u041F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u044E\u0442\u0441\u044F \u0442\u043E\u043B\u044C\u043A\u043E \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F JPEG, PNG \u0438 WebP"
        });
      }
      const photo = await photoStorage.savePhoto({
        coupleId,
        uploaderLogin: userLogin,
        imageBytes: file.buffer,
        mimeType: detectedMime,
        caption,
        width: !isNaN(width) ? width : null,
        height: !isNaN(height) ? height : null
      });
      logger.info("\u0424\u043E\u0442\u043E \u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0437\u0430\u0433\u0440\u0443\u0436\u0435\u043D\u043E \u0432 \u0430\u0440\u0445\u0438\u0432 \u043F\u0430\u0440\u044B", {
        photoId: photo.id,
        coupleId,
        uploaderLogin: userLogin,
        mimeType: photo.mimeType,
        sizeBytes: file.size
      });
      return res.status(201).json({
        success: true,
        photo
      });
    } catch (err) {
      logger.error("\u041A\u0440\u0438\u0442\u0438\u0447\u0435\u0441\u043A\u0430\u044F \u043E\u0448\u0438\u0431\u043A\u0430 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u044F \u0444\u043E\u0442\u043E \u0432 \u0430\u0440\u0445\u0438\u0432", err);
      return res.status(500).json({ error: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u0444\u043E\u0442\u043E" });
    }
  }
);
photoRouter.get("/list/:coupleId", requireAuth, requirePairOwnership, async (req, res) => {
  try {
    const coupleId = req.params.coupleId;
    const limit = Math.min(Math.max(1, parseInt(req.query.limit, 10) || 100), 100);
    const offset = Math.max(0, parseInt(req.query.offset, 10) || 0);
    const photos2 = await photoStorage.listPhotos(coupleId, limit, offset);
    return res.json({
      success: true,
      photos: photos2
    });
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438 \u0441\u043F\u0438\u0441\u043A\u0430 \u0444\u043E\u0442\u043E \u0430\u0440\u0445\u0438\u0432\u0430", err);
    return res.status(500).json({ error: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u043E\u043B\u0443\u0447\u0438\u0442\u044C \u0441\u043F\u0438\u0441\u043E\u043A \u0444\u043E\u0442\u043E" });
  }
});
photoRouter.get("/image/:id", requireAuth, async (req, res) => {
  try {
    const photoId = req.params.id;
    const userLogin = req.user?.login;
    if (!userLogin) {
      return res.status(401).json({ error: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F" });
    }
    const photo = await photoStorage.getPhotoBytes(photoId);
    if (!photo) {
      return res.status(404).json({ error: "\u0424\u043E\u0442\u043E\u0433\u0440\u0430\u0444\u0438\u044F \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430" });
    }
    if (!await isUserAuthorizedForCouple(photo.coupleId, userLogin)) {
      logger.security("\u041D\u0435\u0441\u0430\u043D\u043A\u0446\u0438\u043E\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u0430\u044F \u043F\u043E\u043F\u044B\u0442\u043A\u0430 \u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0430 \u0444\u043E\u0442\u043E (IDOR)", {
        userLogin,
        photoId,
        targetCoupleId: photo.coupleId,
        ip: req.ip
      });
      return res.status(403).json({ error: "\u0414\u043E\u0441\u0442\u0443\u043F \u043A \u044D\u0442\u043E\u0439 \u0444\u043E\u0442\u043E\u0433\u0440\u0430\u0444\u0438\u0438 \u0437\u0430\u043F\u0440\u0435\u0449\u0451\u043D" });
    }
    res.setHeader("Content-Type", photo.mimeType);
    res.setHeader("Cache-Control", "private, max-age=86400");
    return res.end(photo.buffer);
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0432\u044B\u0434\u0430\u0447\u0438 \u0444\u0430\u0439\u043B\u0430 \u0444\u043E\u0442\u043E", err);
    return res.status(500).json({ error: "\u041E\u0448\u0438\u0431\u043A\u0430 \u043F\u0440\u0438 \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u0438\u0438 \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F" });
  }
});
photoRouter.delete("/:id", requireAuth, async (req, res) => {
  try {
    const photoId = req.params.id;
    const userLogin = req.user?.login;
    if (!userLogin) {
      return res.status(401).json({ error: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F" });
    }
    const photo = await photoStorage.getPhotoById(photoId);
    if (!photo) {
      return res.status(404).json({ error: "\u0424\u043E\u0442\u043E\u0433\u0440\u0430\u0444\u0438\u044F \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430" });
    }
    const canDelete = await isUserAuthorizedForCouple(photo.coupleId, userLogin) || photo.uploaderLogin === userLogin;
    if (!canDelete) {
      logger.security("\u041D\u0435\u0441\u0430\u043D\u043A\u0446\u0438\u043E\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u0430\u044F \u043F\u043E\u043F\u044B\u0442\u043A\u0430 \u0443\u0434\u0430\u043B\u0435\u043D\u0438\u044F \u0444\u043E\u0442\u043E (IDOR)", {
        userLogin,
        photoId,
        targetCoupleId: photo.coupleId,
        ip: req.ip
      });
      return res.status(403).json({ error: "\u0423 \u0432\u0430\u0441 \u043D\u0435\u0442 \u043F\u0440\u0430\u0432 \u043D\u0430 \u0443\u0434\u0430\u043B\u0435\u043D\u0438\u0435 \u044D\u0442\u043E\u0439 \u0444\u043E\u0442\u043E\u0433\u0440\u0430\u0444\u0438\u0438" });
    }
    await photoStorage.deletePhoto(photoId);
    logger.info("\u0424\u043E\u0442\u043E\u0433\u0440\u0430\u0444\u0438\u044F \u0443\u0434\u0430\u043B\u0435\u043D\u0430 \u0438\u0437 \u0430\u0440\u0445\u0438\u0432\u0430", {
      photoId,
      userLogin,
      coupleId: photo.coupleId
    });
    return res.json({ success: true, message: "\u0424\u043E\u0442\u043E\u0433\u0440\u0430\u0444\u0438\u044F \u0443\u0434\u0430\u043B\u0435\u043D\u0430" });
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0443\u0434\u0430\u043B\u0435\u043D\u0438\u044F \u0444\u043E\u0442\u043E \u0438\u0437 \u0430\u0440\u0445\u0438\u0432\u0430", err);
    return res.status(500).json({ error: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0443\u0434\u0430\u043B\u0438\u0442\u044C \u0444\u043E\u0442\u043E\u0433\u0440\u0430\u0444\u0438\u044E" });
  }
});

// src/server/modules/realtime/realtime.routes.ts
import { Router as Router8 } from "express";

// src/server/shared/validators/touch.validator.ts
import { z as z6 } from "zod";
var touchEventSchema = z6.object({
  senderLogin: loginSchema,
  senderName: z6.string().max(50).optional(),
  targetLogin: loginSchema,
  actionType: z6.string().min(1).max(50),
  title: z6.string().max(100).optional(),
  subtitle: z6.string().max(100).optional(),
  icon: z6.string().max(50).optional(),
  iconBg: z6.string().max(50).optional(),
  iconColor: z6.string().max(50).optional(),
  customNote: z6.string().max(200).optional()
});

// src/server/modules/realtime/realtime.routes.ts
init_storageService();
var realtimeRouter = Router8();
realtimeRouter.post("/heartbeat", requireAuth, async (req, res) => {
  try {
    const login = req.user?.login;
    if (!login) {
      return res.status(400).json({ error: "\u041D\u0435 \u0443\u043A\u0430\u0437\u0430\u043D \u043B\u043E\u0433\u0438\u043D" });
    }
    const result = await handleHeartbeat(login);
    return res.json(result);
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u043E\u0431\u0440\u0430\u0431\u043E\u0442\u043A\u0438 heartbeat", err);
    return res.status(500).json({ error: "\u041E\u0448\u0438\u0431\u043A\u0430 heartbeat" });
  }
});
realtimeRouter.get("/events-poll", requireAuth, async (req, res) => {
  try {
    const login = req.user?.login || "";
    if (!login) {
      return res.status(400).json({ error: "\u041D\u0435 \u0443\u043A\u0430\u0437\u0430\u043D \u043B\u043E\u0433\u0438\u043D" });
    }
    const requestedCoupleId = typeof req.query?.coupleId === "string" ? req.query.coupleId.trim() : void 0;
    if (requestedCoupleId && !await isUserAuthorizedForCouple(requestedCoupleId, login)) {
      logger.security("\u041E\u0442\u043A\u0430\u0437 \u0432 \u0434\u043E\u0441\u0442\u0443\u043F\u0435 (IDOR: events-poll coupleId)", {
        userLogin: login,
        coupleId: requestedCoupleId,
        ip: req.ip
      });
      return res.status(403).json({ error: "\u041D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0430" });
    }
    const result = await getEventsPoll({
      login,
      coupleId: requestedCoupleId,
      lastEventId: req.query?.lastEventId,
      since: req.query?.since
    });
    return res.json(result);
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u043E\u043F\u0440\u043E\u0441\u0430 \u0441\u043E\u0431\u044B\u0442\u0438\u0439 events-poll", err);
    return res.status(500).json({ error: "\u041E\u0448\u0438\u0431\u043A\u0430 \u043E\u043F\u0440\u043E\u0441\u0430 \u0441\u043E\u0431\u044B\u0442\u0438\u0439" });
  }
});
realtimeRouter.post(["/touch", "/touches"], requireAuth, validateBody(touchEventSchema), async (req, res) => {
  try {
    const authLogin = String(req.user?.login || "").toLowerCase().trim().replace(/^@/, "");
    if (!authLogin) {
      return res.status(401).json({ error: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F" });
    }
    const providedSender = String(req.body.senderLogin || "").toLowerCase().trim().replace(/^@/, "");
    if (providedSender && providedSender !== authLogin) {
      logger.security("\u041E\u0442\u043A\u0430\u0437 \u0432 \u0434\u043E\u0441\u0442\u0443\u043F\u0435 (\u0441\u043F\u0443\u0444\u0438\u043D\u0433 senderLogin \u0432 /touch)", {
        userLogin: authLogin,
        providedSender,
        ip: req.ip
      });
      return res.status(403).json({ error: "\u041D\u0435\u043B\u044C\u0437\u044F \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C \u043A\u0430\u0441\u0430\u043D\u0438\u044F \u043E\u0442 \u0447\u0443\u0436\u043E\u0433\u043E \u0438\u043C\u0435\u043D\u0438" });
    }
    const targetLogin = String(req.body.targetLogin || "").toLowerCase().trim().replace(/^@/, "");
    const currentUser = await findUserByLogin(authLogin);
    const actualPartner = currentUser?.partnerLogin ? String(currentUser.partnerLogin).toLowerCase().trim().replace(/^@/, "") : null;
    if (!actualPartner || targetLogin !== actualPartner) {
      logger.security("\u041E\u0442\u043A\u0430\u0437 \u0432 \u0434\u043E\u0441\u0442\u0443\u043F\u0435 (IDOR: \u043E\u0442\u043F\u0440\u0430\u0432\u043A\u0430 \u043A\u0430\u0441\u0430\u043D\u0438\u044F \u043F\u043E\u0441\u0442\u043E\u0440\u043E\u043D\u043D\u0435\u043C\u0443 \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044E)", {
        userLogin: authLogin,
        targetLogin,
        actualPartner,
        ip: req.ip
      });
      return res.status(403).json({ error: "\u041A\u0430\u0441\u0430\u043D\u0438\u044F \u043C\u043E\u0436\u043D\u043E \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C \u0442\u043E\u043B\u044C\u043A\u043E \u0432\u0430\u0448\u0435\u043C\u0443 \u0442\u0435\u043A\u0443\u0449\u0435\u043C\u0443 \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0443" });
    }
    const result = await sendQuickTouch({
      ...req.body,
      senderLogin: authLogin,
      targetLogin
    });
    return res.json(result);
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u043E\u0442\u043F\u0440\u0430\u0432\u043A\u0438 \u0431\u044B\u0441\u0442\u0440\u043E\u0433\u043E \u043A\u0430\u0441\u0430\u043D\u0438\u044F", err);
    return res.status(500).json({ error: "\u041E\u0448\u0438\u0431\u043A\u0430 \u043E\u0442\u043F\u0440\u0430\u0432\u043A\u0438 \u043A\u0430\u0441\u0430\u043D\u0438\u044F" });
  }
});
realtimeRouter.get("/touches/:login", requireAuth, async (req, res) => {
  try {
    const paramLogin = String(req.params.login || "").toLowerCase().replace(/^@/, "");
    if (!req.user?.login || paramLogin !== req.user.login) {
      return res.status(403).json({ error: "\u041D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0430" });
    }
    const touches = await getUserTouches(paramLogin);
    return res.json({ touches });
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438 \u043A\u0430\u0441\u0430\u043D\u0438\u0439", err);
    return res.status(500).json({ error: "\u041E\u0448\u0438\u0431\u043A\u0430 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438 \u043A\u0430\u0441\u0430\u043D\u0438\u0439" });
  }
});
realtimeRouter.get("/events-stream/:login", requireAuth, (req, res) => {
  const login = String(req.params.login || "").toLowerCase().replace(/^@/, "");
  if (!req.user?.login || login !== req.user.login) {
    res.status(403).json({ error: "\u041D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0430" });
    return;
  }
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    "Connection": "keep-alive",
    "X-Accel-Buffering": "no"
  });
  res.write(": connected\n\n");
  registerSSEClient(login, res);
  const heartbeat = setInterval(() => {
    try {
      res.write(": heartbeat\n\n");
    } catch {
      clearInterval(heartbeat);
    }
  }, 2e4);
  req.on("close", () => {
    clearInterval(heartbeat);
    removeSSEClient(login, res);
  });
});
var pushRouter = Router8();
pushRouter.get("/vapid-public-key", (_req, res) => {
  return res.json({ publicKey: getVapidPublicKey() });
});
pushRouter.post("/subscribe", requireAuth, async (req, res) => {
  try {
    const { subscription, coupleId } = req.body;
    const userLogin = req.user?.login;
    if (!userLogin) {
      return res.status(401).json({ error: "\u041D\u0435\u0430\u0432\u0442\u043E\u0440\u0438\u0437\u043E\u0432\u0430\u043D" });
    }
    let validatedCoupleId = null;
    if (coupleId) {
      const cleanCoupleId = String(coupleId).trim();
      if (!await isUserAuthorizedForCouple(cleanCoupleId, userLogin)) {
        return res.status(403).json({ error: "\u041D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0430 \u043A \u0443\u043A\u0430\u0437\u0430\u043D\u043D\u043E\u0439 \u043F\u0430\u0440\u0435" });
      }
      validatedCoupleId = cleanCoupleId;
    }
    if (subscription) {
      await savePushSubscription({
        userLogin,
        coupleId: validatedCoupleId,
        subscription
      });
    }
    return res.json({ status: "subscribed" });
  } catch (err) {
    logger.warn("\u041E\u0448\u0438\u0431\u043A\u0430 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u044F push-\u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0438:", void 0, err);
    return res.status(500).json({ error: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u043F\u043E\u0434\u043F\u0438\u0441\u043A\u0443" });
  }
});
pushRouter.post("/send-test", requireAuth, async (req, res) => {
  try {
    const userLogin = req.user?.login;
    if (!userLogin) {
      return res.status(401).json({ error: "\u041D\u0435\u0430\u0432\u0442\u043E\u0440\u0438\u0437\u043E\u0432\u0430\u043D" });
    }
    const { title, body } = req.body;
    const notificationTitle = title || "Loop \u2022 \u0412\u043D\u0438\u043C\u0430\u043D\u0438\u0435 \u043F\u0430\u0440\u0442\u043D\u0451\u0440\u0430";
    const notificationBody = body || "\u0422\u0435\u0441\u0442\u043E\u0432\u043E\u0435 push-\u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u0435 \u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0434\u043E\u0441\u0442\u0430\u0432\u043B\u0435\u043D\u043E.";
    const sentCount = await sendPushToUser(userLogin, {
      title: notificationTitle,
      body: notificationBody,
      icon: "/icon.svg",
      tag: "test-push",
      url: "/"
    });
    return res.json({
      status: "dispatched",
      title: notificationTitle,
      body: notificationBody,
      sentCount
    });
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0442\u0435\u0441\u0442\u043E\u0432\u043E\u0439 \u043E\u0442\u043F\u0440\u0430\u0432\u043A\u0438 \u043F\u0443\u0448\u0430:", err);
    return res.status(500).json({ error: "\u041E\u0448\u0438\u0431\u043A\u0430 \u043E\u0442\u043F\u0440\u0430\u0432\u043A\u0438 push-\u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u044F" });
  }
});

// src/server/modules/tests/tests.routes.ts
import { Router as Router9 } from "express";
import { z as z7 } from "zod";
var testsRouter = Router9();
testsRouter.get("/status", requireAuth, async (req, res, next) => {
  try {
    const userLogin = req.user?.login;
    if (!userLogin) {
      return res.status(401).json({ error: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F" });
    }
    const statuses = await getTestsStatusForUser(userLogin);
    return res.status(200).json({
      success: true,
      statuses
    });
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u0438\u044F \u0441\u0442\u0430\u0442\u0443\u0441\u043E\u0432 \u0442\u0435\u0441\u0442\u043E\u0432", err);
    next(err);
  }
});
testsRouter.get("/overview", requireAuth, async (req, res, next) => {
  try {
    const userLogin = req.user?.login;
    if (!userLogin) {
      return res.status(401).json({ error: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F" });
    }
    const statuses = await getTestsStatusForUser(userLogin);
    const testsWithSphere = statuses.map((s) => ({
      ...s,
      sphere: getSphereByTestId(s.testId) || "unknown"
    }));
    const overview = {
      totalTests: statuses.length,
      myCompletedCount: statuses.filter((s) => s.isCompletedByMe).length,
      partnerCompletedCount: statuses.filter((s) => s.isCompletedByPartner).length,
      isCoupleReportReady: statuses.every(
        (s) => s.isCompletedByMe && s.isCompletedByPartner
      ),
      tests: testsWithSphere.map((s) => ({
        id: s.testId,
        sphere: s.sphere,
        isCompletedByMe: s.isCompletedByMe,
        isCompletedByPartner: s.isCompletedByPartner,
        myDraft: null
      }))
    };
    return res.status(200).json({
      success: true,
      ...overview
    });
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u0438\u044F \u043E\u0431\u0437\u043E\u0440\u0430 \u0442\u0435\u0441\u0442\u043E\u0432", err);
    next(err);
  }
});
testsRouter.get("/catalog", requireAuth, async (_req, res) => {
  return res.status(200).json({
    success: true,
    testIds: CATALOG_TEST_IDS,
    expectedQuestions: EXPECTED_QUESTIONS
  });
});
testsRouter.post(
  "/submit",
  requireAuth,
  requirePairOwnership,
  validateBody(
    z7.object({
      testId: z7.string().min(1),
      answers: z7.array(
        z7.object({
          questionId: z7.string(),
          value: z7.union([z7.string(), z7.number()]),
          scaleId: z7.string().max(64).nullish(),
          reactionTimeMs: z7.number().int().nonnegative().nullish(),
          toggleCount: z7.number().int().nonnegative().nullish(),
          targetType: z7.enum(["self", "partner_observation"]).nullish(),
          rawPayload: z7.record(z7.string(), z7.unknown()).nullish()
        })
      ).min(1)
    })
  ),
  async (req, res, next) => {
    try {
      const userLogin = req.user?.login;
      const coupleId = await resolveTestCoupleId(userLogin ?? "");
      const { testId, answers } = req.body;
      if (!userLogin || !coupleId) {
        return res.status(401).json({ error: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F \u0438 \u043F\u0430\u0440\u0430" });
      }
      const result = await atomicSubmitTestAnswers(testId, coupleId, userLogin, answers);
      return res.status(200).json({ success: true, ...result });
    } catch (err) {
      logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u043E\u0442\u043F\u0440\u0430\u0432\u043A\u0438 \u0442\u0435\u0441\u0442\u0430", err);
      if (err instanceof Error && err.message.startsWith("ValidationFailed")) {
        return res.status(400).json({ error: err.message });
      }
      next(err);
    }
  }
);
testsRouter.post(
  "/answer",
  requireAuth,
  requirePairOwnership,
  validateBody(
    z7.object({
      testId: z7.string().min(1),
      questionId: z7.string().min(1),
      selectedValue: z7.union([z7.string(), z7.number()]).optional(),
      reactionTimeMs: z7.number().nullable().optional(),
      toggleCount: z7.number().nullable().optional(),
      targetType: z7.string().nullable().optional(),
      rawPayload: z7.any().optional()
    })
  ),
  async (req, res, next) => {
    try {
      const userLogin = req.user?.login;
      const coupleId = await resolveTestCoupleId(userLogin ?? "");
      const { testId, questionId, selectedValue, reactionTimeMs, toggleCount, targetType, rawPayload } = req.body;
      if (!userLogin || !coupleId) {
        return res.status(401).json({ error: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F \u0438 \u043F\u0430\u0440\u0430" });
      }
      const result = await submitTestAnswer({
        testId,
        coupleId,
        userLogin,
        questionId,
        selectedValue,
        reactionTimeMs,
        toggleCount,
        targetType,
        rawPayload
      });
      return res.status(200).json({ success: true, ...result });
    } catch (err) {
      logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0437\u0430\u043F\u0438\u0441\u0438 \u043E\u0442\u0432\u0435\u0442\u0430", err);
      next(err);
    }
  }
);
testsRouter.post(
  "/draft",
  requireAuth,
  validateBody(
    z7.object({
      testId: z7.string().min(1),
      currentQuestionIndex: z7.number().int().min(0),
      answers: z7.union([
        z7.record(z7.string(), z7.unknown()),
        z7.array(
          z7.object({
            questionId: z7.string(),
            value: z7.union([z7.string(), z7.number()])
          })
        )
      ])
    })
  ),
  async (req, res, next) => {
    try {
      const userLogin = req.user?.login;
      const { testId, currentQuestionIndex, answers } = req.body;
      if (!userLogin) {
        return res.status(401).json({ error: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F" });
      }
      const result = await saveTestDraft(userLogin, testId, currentQuestionIndex, answers);
      return res.status(200).json({ success: true, ...result });
    } catch (err) {
      logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u044F \u0447\u0435\u0440\u043D\u043E\u0432\u0438\u043A\u0430", err);
      next(err);
    }
  }
);
testsRouter.get("/draft/:testId", requireAuth, async (req, res, next) => {
  try {
    const userLogin = req.user?.login;
    const { testId } = req.params;
    if (!userLogin) {
      return res.status(401).json({ error: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F" });
    }
    const draft = await getTestDraft(userLogin, testId);
    return res.status(200).json({ success: true, draft });
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u0438\u044F \u0447\u0435\u0440\u043D\u043E\u0432\u0438\u043A\u0430", err);
    next(err);
  }
});
testsRouter.delete("/draft/:testId", requireAuth, async (req, res, next) => {
  try {
    const userLogin = req.user?.login;
    const { testId } = req.params;
    if (!userLogin) {
      return res.status(401).json({ error: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u0430 \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F" });
    }
    const result = await clearTestDraft(userLogin, testId);
    return res.status(200).json({ success: true, ...result });
  } catch (err) {
    logger.error("\u041E\u0448\u0438\u0431\u043A\u0430 \u0443\u0434\u0430\u043B\u0435\u043D\u0438\u044F \u0447\u0435\u0440\u043D\u043E\u0432\u0438\u043A\u0430", err);
    next(err);
  }
});

// src/server/app.ts
var app = express();
async function initDatabase() {
  const isProd9 = process.env.NODE_ENV === "production";
  if (!isSqlConfigured()) {
    if (isProd9) {
      logger.warn("\u0412\u041D\u0418\u041C\u0410\u041D\u0418\u0415: DATABASE_URL \u043D\u0435 \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043D\u0430 \u0432 production (Vercel). \u041F\u043E\u0436\u0430\u043B\u0443\u0439\u0441\u0442\u0430, \u0434\u043E\u0431\u0430\u0432\u044C\u0442\u0435 \u043F\u0435\u0440\u0435\u043C\u0435\u043D\u043D\u0443\u044E DATABASE_URL \u0432 Project Settings -> Environment Variables \u043D\u0430 Vercel.");
      return;
    }
    logger.info("Cloud SQL / PostgreSQL \u043D\u0435 \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043D \u2014 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442\u0441\u044F \u0440\u0435\u0437\u0435\u0440\u0432\u043D\u043E\u0435 \u0445\u0440\u0430\u043D\u0438\u043B\u0438\u0449\u0435 /data/db_store.json \u0434\u043B\u044F dev-\u0440\u0435\u0436\u0438\u043C\u0430");
    return;
  }
  try {
    const pool = createPool();
    if (!pool) {
      logger.warn("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0437\u0434\u0430\u0442\u044C \u043F\u0443\u043B \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0439 \u043A PostgreSQL.");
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
        name varchar(50) NOT NULL DEFAULT '\u0411\u0443\u0441\u0438\u043D\u043A\u0430',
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
    logger.info("\u0422\u0430\u0431\u043B\u0438\u0446\u044B \u0438 \u0438\u043D\u0434\u0435\u043A\u0441\u044B \u0431\u0430\u0437\u044B \u0434\u0430\u043D\u043D\u044B\u0445 \u0443\u0441\u043F\u0435\u0448\u043D\u043E \u043F\u0440\u043E\u0432\u0435\u0440\u0435\u043D\u044B/\u0441\u043E\u0437\u0434\u0430\u043D\u044B \u0432 PostgreSQL");
  } catch (err) {
    const errorObj = err instanceof Error ? { message: err.message, stack: err.stack } : err;
    if (isProd9) {
      logger.error("\u041F\u0440\u0435\u0434\u0443\u043F\u0440\u0435\u0436\u0434\u0435\u043D\u0438\u0435 \u0438\u043D\u0438\u0446\u0438\u0430\u043B\u0438\u0437\u0430\u0446\u0438\u0438 \u0442\u0430\u0431\u043B\u0438\u0446 PostgreSQL \u0432 production:", { error: errorObj });
    } else {
      logger.warn("\u041E\u0448\u0438\u0431\u043A\u0430 \u043F\u0440\u0438 \u043F\u0440\u043E\u0432\u0435\u0440\u043A\u0435/\u0441\u043E\u0437\u0434\u0430\u043D\u0438\u0438 \u0442\u0430\u0431\u043B\u0438\u0446 PostgreSQL, \u043F\u0435\u0440\u0435\u043A\u043B\u044E\u0447\u0430\u0435\u043C\u0441\u044F \u043D\u0430 \u0430\u0432\u0430\u0440\u0438\u0439\u043D\u044B\u0439 \u0440\u0435\u0436\u0438\u043C:", { error: errorObj });
    }
  }
}
var dbInitPromise = null;
function ensureDatabaseInitialized() {
  if (!dbInitPromise) {
    dbInitPromise = initDatabase().catch((err) => {
      dbInitPromise = null;
      logger.error("Database initialization error:", err);
    });
  }
  return dbInitPromise;
}
app.use(async (req, res, next) => {
  const isHealthCheck = req.path === "/health" || req.path === "/api/health";
  if (!isHealthCheck && (req.path.startsWith("/api") || req.path.startsWith("/auth") || req.path.startsWith("/pair"))) {
    try {
      await ensureDatabaseInitialized();
    } catch (err) {
      logger.error("Database initialization check failed during request:", err);
      return res.status(503).json({
        error: "\u0411\u0430\u0437\u0430 \u0434\u0430\u043D\u043D\u044B\u0445 \u0432\u0440\u0435\u043C\u0435\u043D\u043D\u043E \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430. \u041F\u043E\u0436\u0430\u043B\u0443\u0439\u0441\u0442\u0430, \u043F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435 DATABASE_URL \u0432 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430\u0445 Vercel."
      });
    }
  }
  next();
});
app.set("trust proxy", 1);
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "'unsafe-inline'",
          ...config.nodeEnv === "production" ? [] : ["'unsafe-eval'"]
        ],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
        imgSrc: ["'self'", "data:", "blob:", "https://*"],
        connectSrc: ["'self'", "https://*", "wss://*"],
        frameAncestors: ["'self'", "https://*.google.com", "https://aistudio.google.com", "https://*.run.app"]
      }
    },
    xFrameOptions: false,
    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: false,
    crossOriginResourcePolicy: false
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
        const extra = (process.env.ALLOWED_ORIGINS || "").split(",").map((o) => o.trim()).filter(Boolean).map((o) => {
          try {
            return new URL(o).hostname;
          } catch {
            return "";
          }
        }).filter(Boolean);
        const allowed = /* @__PURE__ */ new Set([
          "loopza.vercel.app",
          "loop-vtkn1.vercel.app",
          "loop-git-main-vtkn1.vercel.app",
          ...extra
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
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"]
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
var apiRouter = express.Router();
apiRouter.get("/health", async (req, res) => {
  const memory = process.memoryUsage();
  let dbStatus = "not_configured";
  let dbLatencyMs = null;
  let dbErrorDetail = null;
  if (isSqlConfigured() && db) {
    const start = Date.now();
    try {
      await db.execute(sql6`SELECT 1`);
      dbLatencyMs = Date.now() - start;
      dbStatus = "connected";
    } catch (err) {
      dbStatus = "error";
      const errorObj = err instanceof Error ? { message: err.message, stack: err.stack } : String(err);
      logger.error("Health check DB ping failed:", { error: errorObj });
      dbErrorDetail = config.nodeEnv === "production" ? "database_connection_failed" : err instanceof Error ? err.message : String(err);
    }
  }
  const isHealthy = dbStatus === "connected" || dbStatus === "not_configured";
  const statusCode = isHealthy ? 200 : 503;
  return res.status(statusCode).json({
    status: isHealthy ? "ok" : "degraded",
    environment: config.nodeEnv,
    version: "2.1.0",
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    database: {
      status: dbStatus,
      latencyMs: dbLatencyMs,
      error: dbErrorDetail
    },
    system: {
      memoryRssMb: Math.round(memory.rss / 1024 / 1024),
      memoryHeapUsedMb: Math.round(memory.heapUsed / 1024 / 1024)
    }
  });
});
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
      } catch (err) {
        logger.warn("DB clear tables warning:", { error: String(err) });
      }
    }
    writeEmergencyFile({ users: {}, pairRequests: [], coupleData: {}, chatMessages: [], rateLimits: {}, photos: [] });
    return res.json({ ok: true });
  } catch (err) {
    logger.error("Failed to clear data:", err);
    return res.status(500).json({ error: "Failed to clear data" });
  }
});
apiRouter.post("/log-error", errorLogLimiter, (req, res) => {
  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const sanitizeStr = (val, maxLen) => typeof val === "string" ? val.slice(0, maxLen) : void 0;
    const clientError = {
      type: sanitizeStr(body.type, 40) || "client_error",
      message: sanitizeStr(body.message, 500) || "Unknown client error",
      filename: sanitizeStr(body.filename, 200),
      lineno: typeof body.lineno === "number" ? body.lineno : void 0,
      colno: typeof body.colno === "number" ? body.colno : void 0,
      stack: sanitizeStr(body.stack, 1500)
    };
    logger.warn("Client error reported:", { clientError, ip: req.ip });
  } catch (err) {
    logger.error("Failed to process client-error:", err);
  }
  return res.json({ ok: true });
});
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
app.use("/api", apiRouter);
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API route not found", code: "NOT_FOUND" });
});
app.use("/", apiRouter);
app.use(errorHandler);
var app_default = app;
export {
  app,
  callGroqChat,
  app_default as default,
  ensureDatabaseInitialized,
  initDatabase,
  logger
};
//# sourceMappingURL=index.js.map
