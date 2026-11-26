INSERT INTO measurement_unit (
    measurement_name,
    metric_unit,
    imperial_unit,
    metric_to_imperial
)
VALUES
('Weight', 'g', 'oz', 0.035274),
('Volume', 'ml', 'fl oz', 0.033814),
('Length', 'cm', 'in', 0.393701),
('Count', '', '', 1);

INSERT INTO account (
    username,
    password_hash,
    created_at,
    dark_mode,
    units
)
VALUES
(
    'Aidan Williams',
    '$argon2id$v=19$m=65536,t=3,p=4$Cz91B6+uRp5p+yUMSKyT'
    || 'xQ$YOaKtxf8Kkux/E7o81a7zedoCUjVX7PW/+XCYcImy50',
    TIMESTAMP '2026-01-15 10:00:00',
    FALSE,
    'metric'
),
(
    'testuser',
    '$argon2id$v=19$m=65536,t=3,p=4$Cz91B6+uRp5p+yUMSKyT'
    || 'xQ$YOaKtxf8Kkux/E7o81a7zedoCUjVX7PW/+XCYcImy50',
    TIMESTAMP '2026-01-16 14:30:00',
    TRUE,
    'imperial'
),
(
    'sophie_martin',
    'fake_test_hash_sophie',
    TIMESTAMP '2026-02-01 09:15:00',
    FALSE,
    'metric'
),
(
    'james_carter',
    'fake_test_hash_james',
    TIMESTAMP '2026-02-03 12:30:00',
    TRUE,
    'imperial'
),
(
    'emma_thompson',
    'fake_test_hash_emma',
    TIMESTAMP '2026-02-05 16:45:00',
    FALSE,
    'metric'
);

INSERT INTO ingredient (
    ingredient_name,
    measurement_id
)
VALUES

('Chicken', (
    SELECT measurement_id FROM measurement_unit
    WHERE measurement_name = 'Weight'
)),
('Lettuce', (
    SELECT measurement_id FROM measurement_unit
    WHERE measurement_name = 'Weight'
)),
('Parmesan', (
    SELECT measurement_id FROM measurement_unit
    WHERE measurement_name = 'Weight'
)),
('Spinach', (
    SELECT measurement_id FROM measurement_unit
    WHERE measurement_name = 'Weight'
)),
('Tomatoes', (
    SELECT measurement_id FROM measurement_unit
    WHERE measurement_name = 'Weight'
)),
('Halloumi', (
    SELECT measurement_id FROM measurement_unit
    WHERE measurement_name = 'Weight'
)),
('Feta Cheese', (
    SELECT measurement_id FROM measurement_unit
    WHERE measurement_name = 'Weight'
)),
('Cheddar Cheese', (
    SELECT measurement_id FROM measurement_unit
    WHERE measurement_name = 'Weight'
)),
('Beef Mince', (
    SELECT measurement_id FROM measurement_unit
    WHERE measurement_name = 'Weight'
)),
('Rice', (
    SELECT measurement_id FROM measurement_unit
    WHERE measurement_name = 'Weight'
)),
('Salmon', (
    SELECT measurement_id FROM measurement_unit
    WHERE measurement_name = 'Weight'
)),
('Falafel', (
    SELECT measurement_id FROM measurement_unit
    WHERE measurement_name = 'Weight'
)),
('Cucumber', (
    SELECT measurement_id FROM measurement_unit
    WHERE measurement_name = 'Weight'
)),
('Caesar Dressing', (
    SELECT measurement_id FROM measurement_unit
    WHERE measurement_name = 'Volume'
)),
('Honey', (
    SELECT measurement_id FROM measurement_unit
    WHERE measurement_name = 'Volume'
)),
('BBQ Sauce', (
    SELECT measurement_id FROM measurement_unit
    WHERE measurement_name = 'Volume'
)),
('Salsa', (
    SELECT measurement_id FROM measurement_unit
    WHERE measurement_name = 'Volume'
)),
('Hummus', (
    SELECT measurement_id FROM measurement_unit
    WHERE measurement_name = 'Volume'
)),
('Olive Oil', (
    SELECT measurement_id FROM measurement_unit
    WHERE measurement_name = 'Volume'
)),
('Tortilla Wraps', (
    SELECT measurement_id FROM measurement_unit
    WHERE measurement_name = 'Count'
)),
('Avocado', (
    SELECT measurement_id FROM measurement_unit
    WHERE measurement_name = 'Count'
)),
('Garlic', (
    SELECT measurement_id FROM measurement_unit
    WHERE measurement_name = 'Count'
)),
('Lemon', (
    SELECT measurement_id FROM measurement_unit
    WHERE measurement_name = 'Count'
));

INSERT INTO recipe (
    created_by_account,
    title,
    recipe_image,
    is_private
)
VALUES

(
    (
        SELECT account_id FROM account
        WHERE username = 'Aidan Williams'
    ),
    'The Ultimate Chicken Caesar Wrap',
    pg_read_binary_file('/images/Cheesy-Chicken-Wraps1.jpg'),
    FALSE
),
(
    (
        SELECT account_id FROM account
        WHERE username = 'sophie_martin'
    ),
    'Honey Garlic Chicken Wrap',
    pg_read_binary_file('/images/chicken-fajita-wraps-01.jpg'),
    FALSE
),
(
    (
        SELECT account_id FROM account
        WHERE username = 'Aidan Williams'
    ),
    'The Super Secret Wrap',
    pg_read_binary_file('/images/chicken-fajita-wraps-01.jpg'),
    TRUE
),
(
    (
        SELECT account_id FROM account
        WHERE username = 'Aidan Williams'
    ),
    'The Ultimate Sneaky Chicken Caesar Wrap',
    pg_read_binary_file('/images/Cheesy-Chicken-Wraps1.jpg'),
    TRUE
),
(
    (
        SELECT account_id FROM account
        WHERE username = 'sophie_martin'
    ),
    'Mediterranean Halloumi Wrap',
    pg_read_binary_file('/images/mediterranean-halloumi.jpg'),
    FALSE
),

(
    (
        SELECT account_id FROM account
        WHERE username = 'james_carter'
    ),
    'BBQ Chicken Crunch Wrap',
    pg_read_binary_file('/images/bbq-chicken-crunch-wrap.jpg'),
    FALSE
),
(
    (
        SELECT account_id FROM account
        WHERE username = 'james_carter'
    ),
    'Cheesy Beef Burrito Wrap',
    pg_read_binary_file('/images/Grilled-Cheese-Burrito-feature.jpg'),
    FALSE
),

(
    (
        SELECT account_id FROM account
        WHERE username = 'emma_thompson'
    ),
    'Spicy Salmon Avocado Wrap',
    pg_read_binary_file('/images/salmon-avocado-wrap.jpg'),
    FALSE
),
(
    (
        SELECT account_id FROM account
        WHERE username = 'emma_thompson'
    ),
    'Crispy Falafel Salad Wrap',
    pg_read_binary_file('/images/falafel-wrap.jpg'),
    FALSE
);

INSERT INTO recipe_ingredient (
    recipe_id,
    ingredient_id,
    metric_quantity,
    sort_order
)
SELECT
    r.recipe_id,
    i.ingredient_id,
    v.quantity,
    v.sort_order
FROM (
    VALUES

    (
        'The Ultimate Chicken Caesar Wrap', 'Chicken', 200, 1
    ),
    (
        'The Ultimate Chicken Caesar Wrap', 'Tortilla Wraps', 2, 2
    ),
    (
        'The Ultimate Chicken Caesar Wrap', 'Lettuce', 50, 3
    ),
    (
        'The Ultimate Chicken Caesar Wrap', 'Caesar Dressing', 30, 4
    ),
    (
        'The Ultimate Chicken Caesar Wrap', 'Parmesan', 30, 5
    ),

    (
        'Honey Garlic Chicken Wrap', 'Chicken', 200, 1
    ),
    (
        'Honey Garlic Chicken Wrap', 'Tortilla Wraps', 2, 2
    ),
    (
        'Honey Garlic Chicken Wrap', 'Honey', 30, 3
    ),
    (
        'Honey Garlic Chicken Wrap', 'Garlic', 2, 4
    ),
    (
        'Honey Garlic Chicken Wrap', 'Spinach', 40, 5
    ),
    (
        'Honey Garlic Chicken Wrap', 'Tomatoes', 60, 6
    ),

    (
        'Mediterranean Halloumi Wrap', 'Halloumi', 150, 1
    ),
    (
        'Mediterranean Halloumi Wrap', 'Tortilla Wraps', 2, 2
    ),
    (
        'Mediterranean Halloumi Wrap', 'Avocado', 1, 3
    ),
    (
        'Mediterranean Halloumi Wrap', 'Spinach', 40, 4
    ),
    (
        'Mediterranean Halloumi Wrap', 'Tomatoes', 60, 5
    ),
    (
        'Mediterranean Halloumi Wrap', 'Feta Cheese', 30, 6
    ),

    (
        'BBQ Chicken Crunch Wrap', 'Chicken', 200, 1
    ),
    (
        'BBQ Chicken Crunch Wrap', 'Tortilla Wraps', 2, 2
    ),
    (
        'BBQ Chicken Crunch Wrap', 'BBQ Sauce', 40, 3
    ),
    (
        'BBQ Chicken Crunch Wrap', 'Cheddar Cheese', 50, 4
    ),
    (
        'BBQ Chicken Crunch Wrap', 'Lettuce', 40, 5
    ),
    (
        'BBQ Chicken Crunch Wrap', 'Tomatoes', 50, 6
    ),

    (
        'Cheesy Beef Burrito Wrap', 'Beef Mince', 200, 1
    ),
    (
        'Cheesy Beef Burrito Wrap', 'Tortilla Wraps', 2, 2
    )
    ,
    (
        'Cheesy Beef Burrito Wrap', 'Rice', 100, 3
    )
    ,
    (
        'Cheesy Beef Burrito Wrap', 'Cheddar Cheese', 50, 4
    ),
    (
        'Cheesy Beef Burrito Wrap', 'Salsa', 40, 5
    ),
    (
        'Cheesy Beef Burrito Wrap', 'Lettuce', 30, 6
    ),

    (
        'Spicy Salmon Avocado Wrap', 'Salmon', 200, 1
    ),
    (
        'Spicy Salmon Avocado Wrap', 'Tortilla Wraps', 2, 2
    ),
    (
        'Spicy Salmon Avocado Wrap', 'Avocado', 1, 3
    ),
    (
        'Spicy Salmon Avocado Wrap', 'Spinach', 40, 4
    ),
    (
        'Spicy Salmon Avocado Wrap', 'Lemon', 1, 5
    ),
    (
        'Spicy Salmon Avocado Wrap', 'Garlic', 1, 6
    ),

    (
        'Crispy Falafel Salad Wrap', 'Falafel', 150, 1
    ),
    (
        'Crispy Falafel Salad Wrap', 'Tortilla Wraps', 2, 2
    ),
    (
        'Crispy Falafel Salad Wrap', 'Hummus', 50, 3
    ),
    (
        'Crispy Falafel Salad Wrap', 'Spinach', 40, 4
    ),
    (
        'Crispy Falafel Salad Wrap', 'Tomatoes', 50, 5
    ),
    (
        'Crispy Falafel Salad Wrap', 'Cucumber', 50, 6
    ),
    (
        'Crispy Falafel Salad Wrap', 'Avocado', 1, 7
    )

)

    AS v (recipe_title, ingredient_name, quantity, sort_order)

INNER JOIN recipe AS r
    ON v.recipe_title = r.title

INNER JOIN ingredient AS i
    ON v.ingredient_name = i.ingredient_name;

INSERT INTO recipe_step (
    recipe_id,
    step_number,
    instruction
)
SELECT
    r.recipe_id,
    v.step_number,
    v.instruction
FROM (
    VALUES

    (
        'The Ultimate Chicken Caesar Wrap', 1,
        'Cook the chicken until golden and fully cooked.'
    ),
    (
        'The Ultimate Chicken Caesar Wrap', 2,
        'Toss the chicken with Caesar dressing, 
        shredded lettuce and grated Parmesan.'
    ),
    (
        'The Ultimate Chicken Caesar Wrap', 3,
        'Place the mixture in the tortilla, 
        fold in the sides and roll tightly.'
    ),

    (
        'Honey Garlic Chicken Wrap', 1,
        'Cut the chicken into strips and 
        cook in a frying pan until golden and fully cooked.'
    ),
    (
        'Honey Garlic Chicken Wrap', 2,
        'Mix the honey and minced garlic together, then pour over the chicken.'
    ),
    (
        'Honey Garlic Chicken Wrap', 3,
        'Cook for another few minutes 
        until the chicken is coated in the sticky sauce.'
    ),
    (
        'Honey Garlic Chicken Wrap', 4,
        'Add spinach and tomatoes to the tortillas, followed by the chicken.'
    ),
    (
        'Honey Garlic Chicken Wrap', 5,
        'Fold the tortillas into wraps and serve.'
    ),

    (
        'Mediterranean Halloumi Wrap', 1,
        'Slice the halloumi and fry until golden on both sides.'
    ),
    (
        'Mediterranean Halloumi Wrap', 2,
        'Slice the avocado and tomatoes.'
    ),
    (
        'Mediterranean Halloumi Wrap', 3,
        'Lay the spinach, avocado and tomatoes across the tortillas.'
    ),
    (
        'Mediterranean Halloumi Wrap', 4,
        'Add the halloumi and crumble over the feta cheese.'
    ),
    (
        'Mediterranean Halloumi Wrap', 5,
        'Fold the tortillas into wraps and enjoy.'
    ),

    (
        'BBQ Chicken Crunch Wrap', 1,
        'Cook the chicken strips in a frying pan until fully cooked.'
    ),
    (
        'BBQ Chicken Crunch Wrap', 2,
        'Add the BBQ sauce and stir until the chicken is evenly coated.'
    ),
    (
        'BBQ Chicken Crunch Wrap', 3,
        'Lay the chicken, lettuce and tomatoes across the tortillas.'
    ),
    (
        'BBQ Chicken Crunch Wrap', 4,
        'Sprinkle over the cheddar cheese.'
    ),
    (
        'BBQ Chicken Crunch Wrap', 5,
        'Fold the tortillas tightly and toast in a pan until golden and crispy.'
    ),

    (
        'Cheesy Beef Burrito Wrap', 1,
        'Cook the rice according to the packet instructions.'
    ),
    (
        'Cheesy Beef Burrito Wrap', 2,
        'Brown the beef mince in a frying pan until thoroughly cooked.'
    ),
    (
        'Cheesy Beef Burrito Wrap', 3,
        'Warm the tortillas and spread salsa across the middle.'
    ),
    (
        'Cheesy Beef Burrito Wrap', 4,
        'Add the beef, rice, lettuce and cheddar cheese.'
    ),
    (
        'Cheesy Beef Burrito Wrap', 5,
        'Fold in the sides and roll tightly into burritos.'
    ),

    (
        'Spicy Salmon Avocado Wrap', 1,
        'Cut the salmon into chunks and cook thoroughly in a frying pan.'
    ),
    (
        'Spicy Salmon Avocado Wrap', 2,
        'Add minced garlic and a squeeze of lemon juice to the salmon.'
    ),
    (
        'Spicy Salmon Avocado Wrap', 3,
        'Slice the avocado and prepare the spinach.'
    ),
    (
        'Spicy Salmon Avocado Wrap', 4,
        'Place the spinach and avocado onto the tortillas.'
    ),
    (
        'Spicy Salmon Avocado Wrap', 5,
        'Add the salmon, fold the tortillas and serve.'
    ),

    (
        'Crispy Falafel Salad Wrap', 1,
        'Cook the falafel according to the packet instructions until crispy.'
    ),
    (
        'Crispy Falafel Salad Wrap', 2,
        'Prepare the spinach, tomatoes and cucumber.'
    ),
    (
        'Crispy Falafel Salad Wrap', 3,
        'Spread the hummus across the tortillas.'
    ),
    (
        'Crispy Falafel Salad Wrap', 4,
        'Add the vegetables, avocado and crispy falafel.'
    ),
    (
        'Crispy Falafel Salad Wrap', 5,
        'Fold the tortillas into wraps and serve immediately.'
    )

)
    AS v (recipe_title, step_number, instruction)

INNER JOIN recipe AS r
    ON v.recipe_title = r.title;

INSERT INTO favourite (
    recipe_id,
    account_id,
    favourited_at
)
SELECT
    r.recipe_id,
    a.account_id,
    v.favourited_at
FROM (
    VALUES
    (
        'The Ultimate Chicken Caesar Wrap', 'testuser',
        TIMESTAMP '2026-01-16 15:00:00'
    ),

    (
        'Honey Garlic Chicken Wrap', 'james_carter',
        TIMESTAMP '2026-02-07 10:30:00'
    ),

    (
        'Mediterranean Halloumi Wrap', 'emma_thompson',
        TIMESTAMP '2026-02-08 14:20:00'
    ),

    (
        'BBQ Chicken Crunch Wrap', 'sophie_martin',
        TIMESTAMP '2026-02-09 12:00:00'
    ),

    (
        'Cheesy Beef Burrito Wrap', 'emma_thompson',
        TIMESTAMP '2026-02-10 09:15:00'
    ),

    (
        'Crispy Falafel Salad Wrap', 'sophie_martin',
        TIMESTAMP '2026-02-11 18:30:00'
    )

)

    AS v (recipe_title, username, favourited_at)

INNER JOIN recipe AS r
    ON v.recipe_title = r.title

INNER JOIN account AS a
    ON v.username = a.username;

INSERT INTO recipe_like (
    recipe_id,
    account_id,
    liked_at
)
SELECT
    r.recipe_id,
    a.account_id,
    v.liked_at
FROM (
    VALUES
    (
        'The Ultimate Chicken Caesar Wrap', 'testuser',
        TIMESTAMP '2026-01-16 15:05:00'
    ),

    (
        'Honey Garlic Chicken Wrap', 'james_carter',
        TIMESTAMP '2026-02-07 10:35:00'
    ),

    (
        'Honey Garlic Chicken Wrap', 'emma_thompson',
        TIMESTAMP '2026-02-07 11:00:00'
    ),

    (
        'Mediterranean Halloumi Wrap', 'emma_thompson',
        TIMESTAMP '2026-02-08 14:25:00'
    ),

    (
        'BBQ Chicken Crunch Wrap', 'sophie_martin',
        TIMESTAMP '2026-02-09 12:05:00'
    ),

    (
        'BBQ Chicken Crunch Wrap', 'emma_thompson',
        TIMESTAMP '2026-02-09 13:00:00'
    ),

    (
        'Cheesy Beef Burrito Wrap', 'sophie_martin',
        TIMESTAMP '2026-02-10 09:30:00'
    ),

    (
        'Spicy Salmon Avocado Wrap', 'james_carter',
        TIMESTAMP '2026-02-11 18:35:00'
    ),

    (
        'Crispy Falafel Salad Wrap', 'sophie_martin',
        TIMESTAMP '2026-02-12 12:00:00'
    )

)

    AS v (recipe_title, username, liked_at)

INNER JOIN recipe AS r
    ON v.recipe_title = r.title

INNER JOIN account AS a
    ON v.username = a.username;

INSERT INTO comment (
    recipe_id,
    account_id,
    comment_text,
    created_at
)
SELECT
    r.recipe_id,
    a.account_id,
    v.comment_text,
    v.created_at
FROM (
    VALUES
    (
        'The Ultimate Chicken Caesar Wrap', 'testuser',
        'Yum Yum Yum!',
        TIMESTAMP '2026-01-16 15:10:00'
    ),

    (
        'Honey Garlic Chicken Wrap', 'james_carter',
        'That honey garlic sauce is incredible! Definitely making this again.',
        TIMESTAMP '2026-02-07 10:40:00'
    ),

    (
        'Mediterranean Halloumi Wrap', 'emma_thompson',
        'Love halloumi! Added some extra avocado to mine.',
        TIMESTAMP '2026-02-08 14:30:00'
    ),

    (
        'BBQ Chicken Crunch Wrap', 'sophie_martin',
        'Toasting the wrap at the end makes such a difference!',
        TIMESTAMP '2026-02-09 12:10:00'
    ),

    (
        'Cheesy Beef Burrito Wrap', 'emma_thompson',
        'Really filling and easy to make. Great lunch recipe.',
        TIMESTAMP '2026-02-10 09:45:00'
    ),

    (
        'Spicy Salmon Avocado Wrap', 'james_carter',
        'Never thought of putting salmon in a wrap. Surprisingly good!',
        TIMESTAMP '2026-02-11 19:00:00'
    ),

    (
        'Crispy Falafel Salad Wrap', 'sophie_martin',
        'Perfect vegetarian lunch. The hummus works so well.',
        TIMESTAMP '2026-02-12 08:30:00'
    )

)

    AS v (recipe_title, username, comment_text, created_at)

INNER JOIN recipe AS r
    ON v.recipe_title = r.title

INNER JOIN account AS a
    ON v.username = a.username;
