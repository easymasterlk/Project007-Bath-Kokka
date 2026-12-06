PRAGMA foreign_keys=OFF;--> statement-breakpoint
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
            IN ('normal', 'large', 'xl')),
	CONSTRAINT "recipe_unit_check" CHECK("__new_recipe_ingredient"."unit"
            IN ('g', 'ml', 'count'))
);
--> statement-breakpoint
INSERT INTO `__new_recipe_ingredient`("id", "item_id", "ingredient_id", "portion_size", "quantity", "unit") SELECT "id", "item_id", "ingredient_id", "portion_size", "quantity", "unit" FROM `recipe_ingredient`;--> statement-breakpoint
DROP TABLE `recipe_ingredient`;--> statement-breakpoint
ALTER TABLE `__new_recipe_ingredient` RENAME TO `recipe_ingredient`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `recipe_ingredient_idx` ON `recipe_ingredient` (`ingredient_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `recipe_ingredient_unique` ON `recipe_ingredient` (`item_id`,`ingredient_id`,`portion_size`);