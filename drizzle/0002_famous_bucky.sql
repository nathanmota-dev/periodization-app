CREATE TABLE `personal_records` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`session_id` text,
	`session_exercise_id` text,
	`exercise_id` text,
	`exercise_name` text NOT NULL,
	`type` text NOT NULL,
	`load_kg` real,
	`reps` integer,
	`volume_kg` real,
	`estimated_one_rm_kg` real,
	`achieved_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	`created_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`session_id`) REFERENCES `workout_sessions`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`session_exercise_id`) REFERENCES `session_exercises`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`exercise_id`) REFERENCES `exercises`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `personal_records_user_id_idx` ON `personal_records` (`user_id`);--> statement-breakpoint
CREATE INDEX `personal_records_achieved_at_idx` ON `personal_records` (`achieved_at`);--> statement-breakpoint
CREATE INDEX `personal_records_exercise_id_idx` ON `personal_records` (`exercise_id`);--> statement-breakpoint
CREATE TABLE `session_exercises` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`exercise_id` text,
	`exercise_name` text NOT NULL,
	`muscle_group` text NOT NULL,
	`equipment` text NOT NULL,
	`order` integer NOT NULL,
	`log` text,
	`created_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	FOREIGN KEY (`session_id`) REFERENCES `workout_sessions`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`exercise_id`) REFERENCES `exercises`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `session_exercises_session_id_idx` ON `session_exercises` (`session_id`);--> statement-breakpoint
CREATE INDEX `session_exercises_exercise_id_idx` ON `session_exercises` (`exercise_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `session_exercises_session_order_unique` ON `session_exercises` (`session_id`,`order`);--> statement-breakpoint
CREATE TABLE `template_exercises` (
	`id` text PRIMARY KEY NOT NULL,
	`template_id` text NOT NULL,
	`exercise_id` text NOT NULL,
	`order` integer NOT NULL,
	`planned_sets` integer NOT NULL,
	`target_rep_min` integer NOT NULL,
	`target_rep_max` integer NOT NULL,
	`rest_seconds` integer DEFAULT 90 NOT NULL,
	`note` text,
	`created_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	FOREIGN KEY (`template_id`) REFERENCES `workout_templates`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`exercise_id`) REFERENCES `exercises`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE INDEX `template_exercises_template_id_idx` ON `template_exercises` (`template_id`);--> statement-breakpoint
CREATE INDEX `template_exercises_exercise_id_idx` ON `template_exercises` (`exercise_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `template_exercises_template_order_unique` ON `template_exercises` (`template_id`,`order`);--> statement-breakpoint
CREATE TABLE `workout_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`template_id` text,
	`template_name` text NOT NULL,
	`focus` text NOT NULL,
	`status` text DEFAULT 'in_progress' NOT NULL,
	`started_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	`finished_at` integer,
	`duration_seconds` integer,
	`current_exercise_order` integer,
	`created_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`template_id`) REFERENCES `workout_templates`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `workout_sessions_user_id_idx` ON `workout_sessions` (`user_id`);--> statement-breakpoint
CREATE INDEX `workout_sessions_user_status_idx` ON `workout_sessions` (`user_id`,`status`);--> statement-breakpoint
CREATE INDEX `workout_sessions_template_id_idx` ON `workout_sessions` (`template_id`);--> statement-breakpoint
CREATE INDEX `workout_sessions_finished_at_idx` ON `workout_sessions` (`finished_at`);--> statement-breakpoint
CREATE TABLE `workout_sets` (
	`id` text PRIMARY KEY NOT NULL,
	`session_exercise_id` text NOT NULL,
	`order` integer NOT NULL,
	`type` text DEFAULT 'normal' NOT NULL,
	`load_kg` real DEFAULT 0 NOT NULL,
	`reps` integer DEFAULT 0 NOT NULL,
	`completed` integer DEFAULT false NOT NULL,
	`completed_at` integer,
	`created_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	FOREIGN KEY (`session_exercise_id`) REFERENCES `session_exercises`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `workout_sets_session_exercise_id_idx` ON `workout_sets` (`session_exercise_id`);--> statement-breakpoint
CREATE INDEX `workout_sets_type_idx` ON `workout_sets` (`type`);--> statement-breakpoint
CREATE UNIQUE INDEX `workout_sets_session_exercise_order_unique` ON `workout_sets` (`session_exercise_id`,`order`);--> statement-breakpoint
CREATE TABLE `workout_templates` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`focus` text NOT NULL,
	`estimated_duration_minutes` integer DEFAULT 60 NOT NULL,
	`archived_at` integer,
	`created_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `workout_templates_user_id_idx` ON `workout_templates` (`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `workout_templates_user_slug_unique` ON `workout_templates` (`user_id`,`slug`);--> statement-breakpoint
CREATE INDEX `workout_templates_archived_at_idx` ON `workout_templates` (`archived_at`);