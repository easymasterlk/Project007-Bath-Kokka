-- 1. Food Categories

INSERT OR IGNORE INTO food_category
(id, category_name, category_type)
VALUES
('FC001', 'Rice', 'rice'),
('FC002', 'Vegetable Curry', 'curry'),
('FC003', 'Meat Curry', 'protein');


-- 2. Food Items

INSERT OR IGNORE INTO food_item
(id, item_name, item_category, base_unit, description, is_vegetarian, is_active)
VALUES
('F001', 'White Rice', 'FC001', 'g', 'Steamed white rice', 1, 1),
('F002', 'Dhal Curry', 'FC002', 'g', 'Dhal curry prepared with coconut milk', 1, 1),
('F003', 'Chicken Curry', 'FC003', 'g', 'Chicken curry', 0, 1);


-- 3. Ingredients

INSERT OR IGNORE INTO ingredient
(id, ingredient_name, ingredient_category, base_unit)
VALUES
('I001', 'Dhal', 'Grains', 'g'),
('I002', 'Coconut Milk', 'Liquid', 'ml'),
('I003', 'Salt', 'Seasoning', 'g'),
('I004', 'Raw Rice', 'Grains', 'g'),
('I005', 'Chicken', 'Meat', 'g');


-- 4. Recipe Ingredients

INSERT OR IGNORE INTO recipe_ingredient
(id, item_id, ingredient_id, portion_size, quantity, unit)
VALUES
('R001', 'F002', 'I001', 'normal', 50, 'g'),
('R002', 'F002', 'I002', 'normal', 25, 'ml'),
('R003', 'F002', 'I003', 'normal', 2, 'g'),
('R004', 'F001', 'I004', 'normal', 100, 'g'),
('R005', 'F003', 'I005', 'normal', 80, 'g');


-- 5. Daily Menu

INSERT OR IGNORE INTO daily_menu
(id, menu_date, meal_category, menu_status, service_status)
VALUES
('M001', '2026-12-05', 'lunch', 'draft', 'closed');


-- 6. Daily Menu Items

INSERT OR IGNORE INTO daily_menu_item
(item_id, menu_id)
VALUES
('F001', 'M001'),
('F002', 'M001'),
('F003', 'M001');
