import { sql } from "drizzle-orm";
import {
  index,
  integer,
  primaryKey,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const roles = ["user", "admin"] as const;
export const themes = ["dark", "light"] as const;
export const exerciseSources = ["global", "custom"] as const;
export const setTypes = [
  "warm_up",
  "feeder",
  "top_set",
  "back_off",
  "normal",
  "drop_set",
  "rest_pause",
  "failure",
  "partial",
] as const;
export const workoutSessionStatuses = [
  "in_progress",
  "completed",
  "cancelled",
] as const;
export const prTypes = [
  "load",
  "reps",
  "volume",
  "estimated_1rm",
] as const;

export type Role = (typeof roles)[number];
export type Theme = (typeof themes)[number];
export type ExerciseSource = (typeof exerciseSources)[number];
export type SetType = (typeof setTypes)[number];
export type WorkoutSessionStatus = (typeof workoutSessionStatuses)[number];
export type PrType = (typeof prTypes)[number];

export const users = sqliteTable("users", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "timestamp_ms" }),
  image: text("image"),
  role: text("role", { enum: roles }).notNull().default("user"),
  loadUnit: text("load_unit", { enum: ["kg"] }).notNull().default("kg"),
  theme: text("theme", { enum: themes }).notNull().default("dark"),
  defaultRestSeconds: integer("default_rest_seconds")
    .notNull()
    .default(90),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch('subsec') * 1000)`),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch('subsec') * 1000)`),
});

export const accounts = sqliteTable(
  "accounts",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    primaryKey({
      columns: [account.provider, account.providerAccountId],
    }),
  ],
);

export const sessions = sqliteTable("sessions", {
  sessionToken: text("session_token").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: integer("expires", { mode: "timestamp_ms" }).notNull(),
});

export const verificationTokens = sqliteTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: integer("expires", { mode: "timestamp_ms" }).notNull(),
  },
  (verificationToken) => [
    primaryKey({
      columns: [verificationToken.identifier, verificationToken.token],
    }),
  ],
);

export const authenticators = sqliteTable(
  "authenticators",
  {
    credentialID: text("credential_id").notNull().unique(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    providerAccountId: text("provider_account_id").notNull(),
    credentialPublicKey: text("credential_public_key").notNull(),
    counter: integer("counter").notNull(),
    credentialDeviceType: text("credential_device_type").notNull(),
    credentialBackedUp: integer("credential_backed_up", {
      mode: "boolean",
    }).notNull(),
    transports: text("transports"),
  },
  (authenticator) => [
    primaryKey({
      columns: [authenticator.userId, authenticator.credentialID],
    }),
  ],
);

export const exercises = sqliteTable(
  "exercises",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    name: text("name").notNull(),
    muscleGroup: text("muscle_group").notNull(),
    equipment: text("equipment").notNull(),
    movementPattern: text("movement_pattern"),
    source: text("source", { enum: exerciseSources })
      .notNull()
      .default("global"),
    userId: text("user_id").references(() => users.id, {
      onDelete: "cascade",
    }),
    archivedAt: integer("archived_at", { mode: "timestamp_ms" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch('subsec') * 1000)`),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch('subsec') * 1000)`),
  },
  (exercise) => [
    index("exercises_source_idx").on(exercise.source),
    index("exercises_user_id_idx").on(exercise.userId),
    index("exercises_archived_at_idx").on(exercise.archivedAt),
  ],
);

export const userFavoriteExercises = sqliteTable(
  "user_favorite_exercises",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    exerciseId: text("exercise_id")
      .notNull()
      .references(() => exercises.id, { onDelete: "cascade" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch('subsec') * 1000)`),
  },
  (favorite) => [
    primaryKey({
      columns: [favorite.userId, favorite.exerciseId],
    }),
    index("user_favorite_exercises_user_id_idx").on(favorite.userId),
    index("user_favorite_exercises_exercise_id_idx").on(
      favorite.exerciseId,
    ),
  ],
);

export const workoutTemplates = sqliteTable(
  "workout_templates",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    focus: text("focus").notNull(),
    estimatedDurationMinutes: integer("estimated_duration_minutes")
      .notNull()
      .default(60),
    archivedAt: integer("archived_at", { mode: "timestamp_ms" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch('subsec') * 1000)`),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch('subsec') * 1000)`),
  },
  (template) => [
    index("workout_templates_user_id_idx").on(template.userId),
    uniqueIndex("workout_templates_user_slug_unique").on(
      template.userId,
      template.slug,
    ),
    index("workout_templates_archived_at_idx").on(template.archivedAt),
  ],
);

export const templateExercises = sqliteTable(
  "template_exercises",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    templateId: text("template_id")
      .notNull()
      .references(() => workoutTemplates.id, { onDelete: "cascade" }),
    exerciseId: text("exercise_id")
      .notNull()
      .references(() => exercises.id, { onDelete: "restrict" }),
    order: integer("order").notNull(),
    plannedSets: integer("planned_sets").notNull(),
    targetRepMin: integer("target_rep_min").notNull(),
    targetRepMax: integer("target_rep_max").notNull(),
    restSeconds: integer("rest_seconds").notNull().default(90),
    note: text("note"),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch('subsec') * 1000)`),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch('subsec') * 1000)`),
  },
  (templateExercise) => [
    index("template_exercises_template_id_idx").on(
      templateExercise.templateId,
    ),
    index("template_exercises_exercise_id_idx").on(
      templateExercise.exerciseId,
    ),
    uniqueIndex("template_exercises_template_order_unique").on(
      templateExercise.templateId,
      templateExercise.order,
    ),
  ],
);

export const workoutSessions = sqliteTable(
  "workout_sessions",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    templateId: text("template_id").references(() => workoutTemplates.id, {
      onDelete: "set null",
    }),
    templateName: text("template_name").notNull(),
    focus: text("focus").notNull(),
    status: text("status", { enum: workoutSessionStatuses })
      .notNull()
      .default("in_progress"),
    startedAt: integer("started_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch('subsec') * 1000)`),
    finishedAt: integer("finished_at", { mode: "timestamp_ms" }),
    durationSeconds: integer("duration_seconds"),
    currentExerciseOrder: integer("current_exercise_order"),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch('subsec') * 1000)`),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch('subsec') * 1000)`),
  },
  (session) => [
    index("workout_sessions_user_id_idx").on(session.userId),
    index("workout_sessions_user_status_idx").on(
      session.userId,
      session.status,
    ),
    index("workout_sessions_template_id_idx").on(session.templateId),
    index("workout_sessions_finished_at_idx").on(session.finishedAt),
  ],
);

export const sessionExercises = sqliteTable(
  "session_exercises",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    sessionId: text("session_id")
      .notNull()
      .references(() => workoutSessions.id, { onDelete: "cascade" }),
    exerciseId: text("exercise_id").references(() => exercises.id, {
      onDelete: "set null",
    }),
    exerciseName: text("exercise_name").notNull(),
    muscleGroup: text("muscle_group").notNull(),
    equipment: text("equipment").notNull(),
    order: integer("order").notNull(),
    log: text("log"),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch('subsec') * 1000)`),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch('subsec') * 1000)`),
  },
  (sessionExercise) => [
    index("session_exercises_session_id_idx").on(sessionExercise.sessionId),
    index("session_exercises_exercise_id_idx").on(sessionExercise.exerciseId),
    uniqueIndex("session_exercises_session_order_unique").on(
      sessionExercise.sessionId,
      sessionExercise.order,
    ),
  ],
);

export const workoutSets = sqliteTable(
  "workout_sets",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    sessionExerciseId: text("session_exercise_id")
      .notNull()
      .references(() => sessionExercises.id, { onDelete: "cascade" }),
    order: integer("order").notNull(),
    type: text("type", { enum: setTypes }).notNull().default("normal"),
    loadKg: real("load_kg").notNull().default(0),
    reps: integer("reps").notNull().default(0),
    completed: integer("completed", { mode: "boolean" })
      .notNull()
      .default(false),
    completedAt: integer("completed_at", { mode: "timestamp_ms" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch('subsec') * 1000)`),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch('subsec') * 1000)`),
  },
  (set) => [
    index("workout_sets_session_exercise_id_idx").on(
      set.sessionExerciseId,
    ),
    index("workout_sets_type_idx").on(set.type),
    uniqueIndex("workout_sets_session_exercise_order_unique").on(
      set.sessionExerciseId,
      set.order,
    ),
  ],
);

export const personalRecords = sqliteTable(
  "personal_records",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    sessionId: text("session_id").references(() => workoutSessions.id, {
      onDelete: "set null",
    }),
    sessionExerciseId: text("session_exercise_id").references(
      () => sessionExercises.id,
      { onDelete: "set null" },
    ),
    exerciseId: text("exercise_id").references(() => exercises.id, {
      onDelete: "set null",
    }),
    exerciseName: text("exercise_name").notNull(),
    type: text("type", { enum: prTypes }).notNull(),
    loadKg: real("load_kg"),
    reps: integer("reps"),
    volumeKg: real("volume_kg"),
    estimatedOneRmKg: real("estimated_one_rm_kg"),
    achievedAt: integer("achieved_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch('subsec') * 1000)`),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch('subsec') * 1000)`),
  },
  (record) => [
    index("personal_records_user_id_idx").on(record.userId),
    index("personal_records_achieved_at_idx").on(record.achievedAt),
    index("personal_records_exercise_id_idx").on(record.exerciseId),
  ],
);

export const authSchema = {
  users,
  accounts,
  sessions,
  verificationTokens,
  authenticators,
};

export type UserRow = typeof users.$inferSelect;
export type ExerciseRow = typeof exercises.$inferSelect;
export type NewExerciseRow = typeof exercises.$inferInsert;
export type UserFavoriteExerciseRow = typeof userFavoriteExercises.$inferSelect;
export type WorkoutTemplateRow = typeof workoutTemplates.$inferSelect;
export type NewWorkoutTemplateRow = typeof workoutTemplates.$inferInsert;
export type TemplateExerciseRow = typeof templateExercises.$inferSelect;
export type NewTemplateExerciseRow = typeof templateExercises.$inferInsert;
export type WorkoutSessionRow = typeof workoutSessions.$inferSelect;
export type SessionExerciseRow = typeof sessionExercises.$inferSelect;
export type WorkoutSetRow = typeof workoutSets.$inferSelect;
export type PersonalRecordRow = typeof personalRecords.$inferSelect;
