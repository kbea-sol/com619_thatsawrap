-- Assumes 01_schema.sql has already created the tables.

-- MEASUREMENT_UNIT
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

-- ACCOUNT
INSERT INTO account (
    username,
    password_hash,
    created_at,
    dark_mode,
    units
)
VALUES (
    'Aidan Williams',
    '$argon2id$v=19$m=65536,t=3,p=4$Cz91B6+uRp5p+yUMSKyT'
    || 'xQ$YOaKtxf8Kkux/E7o81a7zedoCUjVX7PW/+XCYcImy50',
    TIMESTAMP '2026-01-15 10:00:00',
    FALSE,
    'metric'
),
--legitimate test account, not for production.
--username: testuser
--password: testpass123
(
    'testuser',
    '$argon2id$v=19$m=65536,t=3,p=4$Cz91B6+uRp5p+yUMSKyT'
    || 'xQ$YOaKtxf8Kkux/E7o81a7zedoCUjVX7PW/+XCYcImy50',
    TIMESTAMP '2026-01-16 14:30:00',
    TRUE,
    'imperial'
);

-- INGREDIENT
INSERT INTO ingredient (ingredient_name, measurement_id)
VALUES (
    'Chicken',
    (
        SELECT measurement_id FROM measurement_unit
        WHERE measurement_name = 'Weight'
    )
);

-- RECIPE
INSERT INTO recipe (
    created_by_account,
    title,
    recipe_image,
    is_private
)
VALUES (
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
        WHERE username = 'Aidan Williams'
    ),
    'The Super SecretUltimate Chicken Caesar Wrap',
    pg_read_binary_file('/images/chicken-fajita-wraps-01.jpg'),
    TRUE
);

-- RECIPE_INGREDIENT
INSERT INTO recipe_ingredient (
    recipe_id,
    ingredient_id,
    metric_quantity,
    sort_order
)
VALUES (
    (
        SELECT recipe_id FROM recipe
        WHERE title = 'The Ultimate Chicken Caesar Wrap'
    ),
    (
        SELECT account_id FROM account
        WHERE username = 'Aidan Williams'
    ),
    200,
    1
);

-- RECIPE_STEP
INSERT INTO recipe_step (
    recipe_id,
    step_number,
    instruction
)
VALUES (
    (
        SELECT recipe_id FROM recipe
        WHERE title = 'The Ultimate Chicken Caesar Wrap'
    ),
    1,
    'Cook the chicken until golden and fully cooked. 
    Toss with Caesar dressing, shredded lettuce and grated Parmesan, 
    then wrap everything in a large tortilla.'
);
INSERT INTO recipe_step (
    recipe_id,
    step_number,
    instruction
)
VALUES (
    (
        SELECT recipe_id FROM recipe
        WHERE title = 'The Ultimate Chicken Caesar Wrap'
    ),
    2,
    'Wrap it up!'
);

-- FAVOURITE
INSERT INTO favourite (
    recipe_id,
    account_id,
    favourited_at
)
VALUES (
    (
        SELECT recipe_id FROM recipe
        WHERE title = 'The Ultimate Chicken Caesar Wrap'
    ),
    (
        SELECT account_id FROM account
        WHERE username = 'Aidan Williams'
    ),
    TIMESTAMP '2026-01-15 10:30:00'
);

-- RECIPE_LIKE
INSERT INTO recipe_like (
    recipe_id,
    account_id,
    liked_at
)
VALUES (
    (
        SELECT recipe_id FROM recipe
        WHERE title = 'The Ultimate Chicken Caesar Wrap'
    ),
    (
        SELECT account_id FROM account
        WHERE username = 'Aidan Williams'
    ),
    TIMESTAMP '2026-01-15 10:35:00'
);

-- COMMENT
INSERT INTO comment (
    recipe_id,
    account_id,
    comment_text,
    created_at
)
VALUES (
    (
        SELECT recipe_id FROM recipe
        WHERE title = 'The Ultimate Chicken Caesar Wrap'
    ),
    (
        SELECT account_id FROM account
        WHERE username = 'Aidan Williams'
    ),
    'Yum Yum Yum!',
    TIMESTAMP '2026-01-15 10:40:00'
);
