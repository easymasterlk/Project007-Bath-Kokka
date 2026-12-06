CREATE TABLE `daily_menu` (
	`id` text PRIMARY KEY NOT NULL,
	`menu_date` text NOT NULL,
	`meal_category` text NOT NULL,
	`menu_status` text NOT NULL,
	`service_status` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `daily_menu_item` (
	`item_id` text NOT NULL,
	`menu_id` text NOT NULL,
	FOREIGN KEY (`item_id`) REFERENCES `food_item`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`menu_id`) REFERENCES `daily_menu`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `food_category` (
	`id` text PRIMARY KEY NOT NULL,
	`category_name` text NOT NULL,
	`category_type` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `food_item` (
	`id` text PRIMARY KEY NOT NULL,
	`item_name` text NOT NULL,
	`item_category` text NOT NULL,
	`base_unit` text NOT NULL,
	FOREIGN KEY (`item_category`) REFERENCES `food_category`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `ingredient` (
	`id` text PRIMARY KEY NOT NULL,
	`ingredient_name` text NOT NULL,
	`ingredient_category` text NOT NULL,
	`base_unit` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `recipe_ingredient` (
	`id` text PRIMARY KEY NOT NULL,
	`item_id` text NOT NULL,
	`ingredient_id` text NOT NULL,
	`portion_size` text NOT NULL,
	`quantity` real NOT NULL,
	`unit` text NOT NULL,
	FOREIGN KEY (`item_id`) REFERENCES `food_item`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`ingredient_id`) REFERENCES `ingredient`(`id`) ON UPDATE no action ON DELETE no action
);
