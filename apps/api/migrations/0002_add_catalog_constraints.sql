PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_daily_menu_item` (
	`item_id` text NOT NULL,
	`menu_id` text NOT NULL,
	PRIMARY KEY(`menu_id`, `item_id`),
	FOREIGN KEY (`item_id`) REFERENCES `food_item`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`menu_id`) REFERENCES `daily_menu`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_daily_menu_item`("item_id", "menu_id") SELECT "item_id", "menu_id" FROM `daily_menu_item`;--> statement-breakpoint
DROP TABLE `daily_menu_item`;--> statement-breakpoint
ALTER TABLE `__new_daily_menu_item` RENAME TO `daily_menu_item`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `daily_menu_item_food_idx` ON `daily_menu_item` (`item_id`);--> statement-breakpoint
CREATE TABLE `__new_daily_menu` (
	`id` text PRIMARY KEY NOT NULL,
	`menu_date` text NOT NULL,
	`meal_category` text NOT NULL,
	`menu_status` text NOT NULL,
	`service_status` text NOT NULL,
	CONSTRAINT "meal_category_check" CHECK("__new_daily_menu"."meal_category"
            IN ('breakfast', 'lunch', 'dinner')),
	CONSTRAINT "menu_status_check" CHECK("__new_daily_menu"."menu_status"
            IN ('draft', 'published', 'closed')),
	CONSTRAINT "service_status_check" CHECK("__new_daily_menu"."service_status"
            IN ('open', 'closed'))
);
--> statement-breakpoint
INSERT INTO `__new_daily_menu`("id", "menu_date", "meal_category", "menu_status", "service_status") SELECT "id", "menu_date", "meal_category", "menu_status", "service_status" FROM `daily_menu`;--> statement-breakpoint
DROP TABLE `daily_menu`;--> statement-breakpoint
ALTER TABLE `__new_daily_menu` RENAME TO `daily_menu`;--> statement-breakpoint
CREATE UNIQUE INDEX `daily_menu_date_meal_unique` ON `daily_menu` (`menu_date`,`meal_category`);--> statement-breakpoint
CREATE TABLE `__new_food_category` (
	`id` text PRIMARY KEY NOT NULL,
	`category_name` text NOT NULL,
	`category_type` text NOT NULL,
	CONSTRAINT "category_name_not_empty" CHECK(length(trim("__new_food_category"."category_name")) > 0)
);
--> statement-breakpoint
INSERT INTO `__new_food_category`("id", "category_name", "category_type") SELECT "id", "category_name", "category_type" FROM `food_category`;--> statement-breakpoint
DROP TABLE `food_category`;--> statement-breakpoint
ALTER TABLE `__new_food_category` RENAME TO `food_category`;--> statement-breakpoint
CREATE UNIQUE INDEX `food_category_unique` ON `food_category` (`category_name`,`category_type`);--> statement-breakpoint
CREATE TABLE `__new_food_item` (
	`id` text PRIMARY KEY NOT NULL,
	`item_name` text NOT NULL,
	`item_category` text NOT NULL,
	`base_unit` text NOT NULL,
	FOREIGN KEY (`item_category`) REFERENCES `food_category`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "item_name_not_empty" CHECK(length(trim("__new_food_item"."item_name")) > 0)
);
--> statement-breakpoint
INSERT INTO `__new_food_item`("id", "item_name", "item_category", "base_unit") SELECT "id", "item_name", "item_category", "base_unit" FROM `food_item`;--> statement-breakpoint
DROP TABLE `food_item`;--> statement-breakpoint
ALTER TABLE `__new_food_item` RENAME TO `food_item`;--> statement-breakpoint
CREATE INDEX `food_item_category_idx` ON `food_item` (`item_category`);--> statement-breakpoint
CREATE TABLE `__new_recipe_ingredient` (
	`id` text PRIMARY KEY NOT NULL,
	`item_id` text NOT NULL,
	`ingredient_id` text NOT NULL,
	`portion_size` text NOT NULL,
	`quantity` real NOT NULL,
	`unit` text NOT NULL,
	FOREIGN KEY (`item_id`) REFERENCES `food_item`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`ingredient_id`) REFERENCES `ingredient`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "recipe_quantity_positive" CHECK(typeof("__new_recipe_ingredient"."quantity")
            IN ('integer', 'real')
            AND "__new_recipe_ingredient"."quantity" > 0),
	CONSTRAINT "recipe_portion_size_check" CHECK("__new_recipe_ingredient"."portion_size"
            IN ('normal', 'large', 'small')),
	CONSTRAINT "recipe_unit_check" CHECK("__new_recipe_ingredient"."unit"
            IN ('g', 'ml', 'count'))
);
--> statement-breakpoint
INSERT INTO `__new_recipe_ingredient`("id", "item_id", "ingredient_id", "portion_size", "quantity", "unit") SELECT "id", "item_id", "ingredient_id", "portion_size", "quantity", "unit" FROM `recipe_ingredient`;--> statement-breakpoint
DROP TABLE `recipe_ingredient`;--> statement-breakpoint
ALTER TABLE `__new_recipe_ingredient` RENAME TO `recipe_ingredient`;--> statement-breakpoint
CREATE INDEX `recipe_ingredient_idx` ON `recipe_ingredient` (`ingredient_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `recipe_ingredient_unique` ON `recipe_ingredient` (`item_id`,`ingredient_id`,`portion_size`);--> statement-breakpoint
CREATE TABLE `__new_ingredient` (
	`id` text PRIMARY KEY NOT NULL,
	`ingredient_name` text NOT NULL,
	`ingredient_category` text NOT NULL,
	`base_unit` text NOT NULL,
	CONSTRAINT "ingredient_name_not_empty" CHECK(length(trim("__new_ingredient"."ingredient_name")) > 0),
	CONSTRAINT "ingredient_base_unit_check" CHECK("__new_ingredient"."base_unit" IN ('g', 'ml', 'count'))
);
--> statement-breakpoint
INSERT INTO `__new_ingredient`("id", "ingredient_name", "ingredient_category", "base_unit") SELECT "id", "ingredient_name", "ingredient_category", "base_unit" FROM `ingredient`;--> statement-breakpoint
DROP TABLE `ingredient`;--> statement-breakpoint
ALTER TABLE `__new_ingredient` RENAME TO `ingredient`;