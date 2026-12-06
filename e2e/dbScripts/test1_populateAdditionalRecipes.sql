
-- Add ingredients
INSERT INTO ingredient (ingredient_name, measurement_id)
VALUES
('Chicken Breast', (SELECT measurement_id FROM measurement_unit WHERE measurement_name = 'Weight')),
('BBQ Sauce', (SELECT measurement_id FROM measurement_unit WHERE measurement_name = 'Volume')),
('Cheddar Cheese', (SELECT measurement_id FROM measurement_unit WHERE measurement_name = 'Weight')),
('Lettuce', (SELECT measurement_id FROM measurement_unit WHERE measurement_name = 'Weight')),
('Halloumi', (SELECT measurement_id FROM measurement_unit WHERE measurement_name = 'Weight')),
('Sweet Chilli Sauce', (SELECT measurement_id FROM measurement_unit WHERE measurement_name = 'Volume')),
('Cucumber', (SELECT measurement_id FROM measurement_unit WHERE measurement_name = 'Weight')),
('Beef Mince', (SELECT measurement_id FROM measurement_unit WHERE measurement_name = 'Weight')),
('Bell Pepper', (SELECT measurement_id FROM measurement_unit WHERE measurement_name = 'Count')),
('Taco Seasoning', (SELECT measurement_id FROM measurement_unit WHERE measurement_name = 'Weight')),
('Tortilla Wraps', (SELECT measurement_id FROM measurement_unit WHERE measurement_name = 'Count'))
ON CONFLICT (ingredient_name, measurement_id) DO NOTHING;

-- Add public recipes
INSERT INTO recipe (created_by_account, title, recipe_image, is_private)
VALUES
(
    (SELECT account_id FROM account WHERE username = 'otheruser'),
    'BBQ Chicken Wraps',
    pg_read_binary_file('/images/chicken-fajita-wraps-01.jpg'),
    FALSE
),
(
    (SELECT account_id FROM account WHERE username = 'otheruser'),
    'Crispy Halloumi Wraps',
    NULL,
    FALSE
),
(
    (SELECT account_id FROM account WHERE username = 'otheruser'),
    'Spicy Beef Wraps',
    NULL,
    FALSE
);

-- Add recipe ingredients
INSERT INTO recipe_ingredient (recipe_id, ingredient_id, metric_quantity, sort_order)
SELECT
    r.recipe_id,
    i.ingredient_id,
    v.quantity,
    v.sort_order
FROM (VALUES
    ('BBQ Chicken Wraps', 'Chicken Breast', 300.0, 1),
    ('BBQ Chicken Wraps', 'BBQ Sauce', 60.0, 2),
    ('BBQ Chicken Wraps', 'Cheddar Cheese', 50.0, 3),
    ('BBQ Chicken Wraps', 'Lettuce', 50.0, 4),
    ('BBQ Chicken Wraps', 'Tortilla Wraps', 4.0, 5),

    ('Crispy Halloumi Wraps', 'Halloumi', 200.0, 1),
    ('Crispy Halloumi Wraps', 'Sweet Chilli Sauce', 40.0, 2),
    ('Crispy Halloumi Wraps', 'Cucumber', 100.0, 3),
    ('Crispy Halloumi Wraps', 'Lettuce', 50.0, 4),
    ('Crispy Halloumi Wraps', 'Tortilla Wraps', 4.0, 5),

    ('Spicy Beef Wraps', 'Beef Mince', 300.0, 1),
    ('Spicy Beef Wraps', 'Bell Pepper', 2.0, 2),
    ('Spicy Beef Wraps', 'Taco Seasoning', 15.0, 3),
    ('Spicy Beef Wraps', 'Cheddar Cheese', 50.0, 4),
    ('Spicy Beef Wraps', 'Tortilla Wraps', 4.0, 5)
) AS v(recipe_title, ingredient_name, quantity, sort_order)
INNER JOIN recipe AS r ON r.title = v.recipe_title
INNER JOIN ingredient AS i ON i.ingredient_name = v.ingredient_name;

-- Add preparation steps
INSERT INTO recipe_step (recipe_id, step_number, instruction)
SELECT
    r.recipe_id,
    v.step_number,
    v.instruction
FROM (VALUES
    ('BBQ Chicken Wraps', 1, 'Cut the chicken into bite-sized pieces.'),
    ('BBQ Chicken Wraps', 2, 'Fry the chicken in a little oil until golden and cooked through.'),
    ('BBQ Chicken Wraps', 3, 'Stir the BBQ sauce into the chicken and heat until coated.'),
    ('BBQ Chicken Wraps', 4, 'Grate the cheese and shred the lettuce.'),
    ('BBQ Chicken Wraps', 5, 'Warm the tortillas, then fill with chicken, cheese and lettuce. Fold and serve.'),

    ('Crispy Halloumi Wraps', 1, 'Slice the halloumi into thick strips.'),
    ('Crispy Halloumi Wraps', 2, 'Fry the halloumi in a little oil until golden and crispy on both sides.'),
    ('Crispy Halloumi Wraps', 3, 'Slice the cucumber and shred the lettuce.'),
    ('Crispy Halloumi Wraps', 4, 'Warm the tortillas and spread each with sweet chilli sauce.'),
    ('Crispy Halloumi Wraps', 5, 'Add the halloumi, cucumber and lettuce. Fold the wraps and serve.'),

    ('Spicy Beef Wraps', 1, 'Dice the bell peppers into small pieces.'),
    ('Spicy Beef Wraps', 2, 'Brown the beef mince in a frying pan.'),
    ('Spicy Beef Wraps', 3, 'Add the peppers and taco seasoning, stirring well.'),
    ('Spicy Beef Wraps', 4, 'Cook until the beef is fully cooked and the peppers have softened.'),
    ('Spicy Beef Wraps', 5, 'Grate the cheese and warm the tortillas.'),
    ('Spicy Beef Wraps', 6, 'Divide the beef mixture between the tortillas, top with cheese, fold and serve.')
) AS v(recipe_title, step_number, instruction)
INNER JOIN recipe AS r ON r.title = v.recipe_title;
