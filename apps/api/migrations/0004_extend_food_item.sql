ALTER TABLE `food_item` ADD `description` text;--> statement-breakpoint
ALTER TABLE `food_item` ADD `is_vegetarian` integer;--> statement-breakpoint
ALTER TABLE `food_item` ADD `is_active` integer DEFAULT true NOT NULL;