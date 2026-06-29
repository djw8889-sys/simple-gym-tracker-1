CREATE TABLE `workoutPlans` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`planName` varchar(255) NOT NULL,
	`exercises` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `workoutPlans_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `workoutRecords` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`workoutName` varchar(255) NOT NULL,
	`sets` int NOT NULL,
	`reps` int NOT NULL,
	`restTime` int NOT NULL,
	`completedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `workoutRecords_id` PRIMARY KEY(`id`)
);
