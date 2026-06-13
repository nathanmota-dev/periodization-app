CREATE TABLE `user_favorite_exercises` (
	`user_id` text NOT NULL,
	`exercise_id` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	PRIMARY KEY(`user_id`, `exercise_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`exercise_id`) REFERENCES `exercises`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `user_favorite_exercises_user_id_idx` ON `user_favorite_exercises` (`user_id`);--> statement-breakpoint
CREATE INDEX `user_favorite_exercises_exercise_id_idx` ON `user_favorite_exercises` (`exercise_id`);