CREATE UNIQUE INDEX `ingredient_name_category_uq` 
ON `ingredient` (
    lower(trim("ingredient_name")),
    lower(trim("ingredient_category"))
);