PRAGMA defer_foreign_keys=TRUE;
CREATE TABLE IF NOT EXISTS "d1_migrations"(
		id         INTEGER PRIMARY KEY AUTOINCREMENT,
		name       TEXT UNIQUE,
		applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(1,'0000_initial_schema.sql','2026-12-03 18:37:01');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(2,'0001_bootstrap.sql','2026-12-03 18:37:01');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(3,'0001_initial_schema.sql','2026-12-03 18:37:02');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(4,'0002_add_catalog_constraints.sql','2026-12-04 10:14:36');
INSERT INTO "d1_migrations" ("id","name","applied_at") VALUES(5,'0003_fix_recipe_portion_size.sql','2026-12-07 12:13:39');
CREATE TABLE `customers` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`university_id` text,
	`registered_at` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`university_id`) REFERENCES `universities`(`id`) ON UPDATE no action ON DELETE no action
);
CREATE TABLE `permissions` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`description` text
);
CREATE TABLE `pickup_points` (
	`id` text PRIMARY KEY NOT NULL,
	`university_id` text NOT NULL,
	`name` text NOT NULL,
	`address` text,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`university_id`) REFERENCES `universities`(`id`) ON UPDATE no action ON DELETE no action
);
CREATE TABLE `qr_tokens` (
	`id` text PRIMARY KEY NOT NULL,
	`customer_id` text NOT NULL,
	`token_hash` text NOT NULL,
	`status` text NOT NULL,
	`created_at` text NOT NULL,
	`invalidated_at` text,
	`issued_by` text,
	FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`issued_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
CREATE TABLE `role_permissions` (
	`role_id` text NOT NULL,
	`permission_id` text NOT NULL,
	PRIMARY KEY(`role_id`, `permission_id`),
	FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`permission_id`) REFERENCES `permissions`(`id`) ON UPDATE no action ON DELETE no action
);
CREATE TABLE `roles` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`name` text NOT NULL
);
CREATE TABLE `staff_pickup_assignments` (
	`staff_id` text NOT NULL,
	`pickup_point_id` text NOT NULL,
	`assigned_at` text NOT NULL,
	PRIMARY KEY(`staff_id`, `pickup_point_id`),
	FOREIGN KEY (`staff_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`pickup_point_id`) REFERENCES `pickup_points`(`id`) ON UPDATE no action ON DELETE no action
);
CREATE TABLE `universities` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`firebase_uid` text NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`phone` text,
	`role_id` text NOT NULL,
	`account_status` text DEFAULT 'active' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON UPDATE no action ON DELETE no action
);
CREATE TABLE app_metadata (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS "daily_menu_item" (
	`item_id` text NOT NULL,
	`menu_id` text NOT NULL,
	PRIMARY KEY(`menu_id`, `item_id`),
	FOREIGN KEY (`item_id`) REFERENCES `food_item`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`menu_id`) REFERENCES `daily_menu`(`id`) ON UPDATE no action ON DELETE no action
);
INSERT INTO "daily_menu_item" ("item_id","menu_id") VALUES('F001','M001');
INSERT INTO "daily_menu_item" ("item_id","menu_id") VALUES('F002','M001');
INSERT INTO "daily_menu_item" ("item_id","menu_id") VALUES('F003','M001');
CREATE TABLE IF NOT EXISTS "daily_menu" (
	`id` text PRIMARY KEY NOT NULL,
	`menu_date` text NOT NULL,
	`meal_category` text NOT NULL,
	`menu_status` text NOT NULL,
	`service_status` text NOT NULL,
	CONSTRAINT "meal_category_check" CHECK("daily_menu"."meal_category"
            IN ('breakfast', 'lunch', 'dinner')),
	CONSTRAINT "menu_status_check" CHECK("daily_menu"."menu_status"
            IN ('draft', 'published', 'closed')),
	CONSTRAINT "service_status_check" CHECK("daily_menu"."service_status"
            IN ('open', 'closed'))
);
INSERT INTO "daily_menu" ("id","menu_date","meal_category","menu_status","service_status") VALUES('M001','2026-12-05','lunch','draft','closed');
CREATE TABLE IF NOT EXISTS "food_category" (
	`id` text PRIMARY KEY NOT NULL,
	`category_name` text NOT NULL,
	`category_type` text NOT NULL,
	CONSTRAINT "category_name_not_empty" CHECK(length(trim("food_category"."category_name")) > 0)
);
INSERT INTO "food_category" ("id","category_name","category_type") VALUES('FC001','Rice','rice');
INSERT INTO "food_category" ("id","category_name","category_type") VALUES('FC002','Vegetable Curry','curry');
INSERT INTO "food_category" ("id","category_name","category_type") VALUES('FC003','Meat Curry','protein');
INSERT INTO "food_category" ("id","category_name","category_type") VALUES('e2e1cf3b-3551-4ca4-97a5-31de27ed5c37','Desserts','dessert');
CREATE TABLE IF NOT EXISTS "food_item" (
	`id` text PRIMARY KEY NOT NULL,
	`item_name` text NOT NULL,
	`item_category` text NOT NULL,
	`base_unit` text NOT NULL,
	FOREIGN KEY (`item_category`) REFERENCES `food_category`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "item_name_not_empty" CHECK(length(trim("food_item"."item_name")) > 0)
);
INSERT INTO "food_item" ("id","item_name","item_category","base_unit") VALUES('F001','White Rice','FC001','g');
INSERT INTO "food_item" ("id","item_name","item_category","base_unit") VALUES('F002','Dhal Curry','FC002','g');
INSERT INTO "food_item" ("id","item_name","item_category","base_unit") VALUES('F003','Chicken Curry','FC003','g');
CREATE TABLE IF NOT EXISTS "ingredient" (
	`id` text PRIMARY KEY NOT NULL,
	`ingredient_name` text NOT NULL,
	`ingredient_category` text NOT NULL,
	`base_unit` text NOT NULL,
	CONSTRAINT "ingredient_name_not_empty" CHECK(length(trim("ingredient"."ingredient_name")) > 0),
	CONSTRAINT "ingredient_base_unit_check" CHECK("ingredient"."base_unit" IN ('g', 'ml', 'count'))
);
INSERT INTO "ingredient" ("id","ingredient_name","ingredient_category","base_unit") VALUES('I001','Dhal','Grains','g');
INSERT INTO "ingredient" ("id","ingredient_name","ingredient_category","base_unit") VALUES('I002','Coconut Milk','Liquid','ml');
INSERT INTO "ingredient" ("id","ingredient_name","ingredient_category","base_unit") VALUES('I003','Salt','Seasoning','g');
INSERT INTO "ingredient" ("id","ingredient_name","ingredient_category","base_unit") VALUES('I004','Raw Rice','Grains','g');
INSERT INTO "ingredient" ("id","ingredient_name","ingredient_category","base_unit") VALUES('I005','Chicken','Meat','g');
CREATE TABLE IF NOT EXISTS "recipe_ingredient" (
	`id` text PRIMARY KEY NOT NULL,
	`item_id` text NOT NULL,
	`ingredient_id` text NOT NULL,
	`portion_size` text NOT NULL,
	`quantity` real NOT NULL,
	`unit` text NOT NULL,
	FOREIGN KEY (`item_id`) REFERENCES `food_item`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`ingredient_id`) REFERENCES `ingredient`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "recipe_quantity_positive" CHECK(typeof("recipe_ingredient"."quantity")
            IN ('integer', 'real')
            AND "recipe_ingredient"."quantity" > 0),
	CONSTRAINT "recipe_portion_size_check" CHECK("recipe_ingredient"."portion_size"
            IN ('normal', 'large', 'xl')),
	CONSTRAINT "recipe_unit_check" CHECK("recipe_ingredient"."unit"
            IN ('g', 'ml', 'count'))
);
INSERT INTO "recipe_ingredient" ("id","item_id","ingredient_id","portion_size","quantity","unit") VALUES('R001','F002','I001','normal',50,'g');
INSERT INTO "recipe_ingredient" ("id","item_id","ingredient_id","portion_size","quantity","unit") VALUES('R002','F002','I002','normal',25,'ml');
INSERT INTO "recipe_ingredient" ("id","item_id","ingredient_id","portion_size","quantity","unit") VALUES('R003','F002','I003','normal',2,'g');
INSERT INTO "recipe_ingredient" ("id","item_id","ingredient_id","portion_size","quantity","unit") VALUES('R004','F001','I004','normal',100,'g');
INSERT INTO "recipe_ingredient" ("id","item_id","ingredient_id","portion_size","quantity","unit") VALUES('R005','F003','I005','normal',80,'g');
DELETE FROM sqlite_sequence;
INSERT INTO "sqlite_sequence" ("name","seq") VALUES('d1_migrations',5);
CREATE UNIQUE INDEX `customers_user_id_unique` ON `customers` (`user_id`);
CREATE UNIQUE INDEX `permissions_code_unique` ON `permissions` (`code`);
CREATE UNIQUE INDEX `pickup_name_uq` ON `pickup_points` (`university_id`,`name`);
CREATE UNIQUE INDEX `qr_tokens_token_hash_unique` ON `qr_tokens` (`token_hash`);
CREATE INDEX `qr_customer_idx` ON `qr_tokens` (`customer_id`,`status`);
CREATE UNIQUE INDEX `roles_code_unique` ON `roles` (`code`);
CREATE UNIQUE INDEX `universities_name_unique` ON `universities` (`name`);
CREATE UNIQUE INDEX `users_firebase_uid_unique` ON `users` (`firebase_uid`);
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);
CREATE INDEX `daily_menu_item_food_idx` ON `daily_menu_item` (`item_id`);
CREATE UNIQUE INDEX `daily_menu_date_meal_unique` ON `daily_menu` (`menu_date`,`meal_category`);
CREATE UNIQUE INDEX `food_category_unique` ON `food_category` (`category_name`,`category_type`);
CREATE INDEX `food_item_category_idx` ON `food_item` (`item_category`);
CREATE INDEX `recipe_ingredient_idx` ON `recipe_ingredient` (`ingredient_id`);
CREATE UNIQUE INDEX `recipe_ingredient_unique` ON `recipe_ingredient` (`item_id`,`ingredient_id`,`portion_size`);