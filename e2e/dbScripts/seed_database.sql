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
    'testuser',
    '$argon2id$v=19$m=65536,t=3,p=4$Cz91B6+uRp5p+yUMSKyT'
    || 'xQ$YOaKtxf8Kkux/E7o81a7zedoCUjVX7PW/+XCYcImy50',
    TIMESTAMP '2026-01-16 14:30:00',
    FALSE,
    'metric'
),
(
    'otheruser',
    '$argon2id$v=19$m=65536,t=3,p=4$Cz91B6+uRp5p+yUMSKyT'
    || 'xQ$YOaKtxf8Kkux/E7o81a7zedoCUjVX7PW/+XCYcImy50',
    TIMESTAMP '2026-02-01 09:15:00',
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
('Tortilla Wraps', (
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
        WHERE username = 'otheruser'
    ),
    'Public Test Wrap',
    pg_read_binary_file('/images/Cheesy-Chicken-Wraps1.jpg'),
    FALSE
),
(
    (
        SELECT account_id FROM account
        WHERE username = 'otheruser'
    ),
    'Private Test Wrap',
    pg_read_binary_file('/images/Cheesy-Chicken-Wraps1.jpg'),
    TRUE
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
        'Public Test Wrap', 'Chicken', 200, 1
    ),
    (
        'Public Test Wrap', 'Tortilla Wraps', 2, 2
    ),

    (
        'Private Test Wrap', 'Chicken', 100, 1
    ),
    (
        'Private Test Wrap', 'Tortilla Wraps', 1, 2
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
        'Public Test Wrap', 1,
        'Cook the chicken until golden and fully cooked.'
    ),
    (
        'Public Test Wrap', 2,
        'Place the chicken in the tortilla and roll tightly.'
    ),

    (
        'Private Test Wrap', 1,
        'Cook the chicken and wrap it in the tortilla.'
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
        'Public Test Wrap', 'otheruser',
        TIMESTAMP '2026-02-07 10:30:00'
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
        'Public Test Wrap', 'otheruser',
        TIMESTAMP '2026-02-07 10:35:00'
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
        'Public Test Wrap', 'otheruser',
        'Test comment.',
        TIMESTAMP '2026-02-07 10:40:00'
    )

)

    AS v (recipe_title, username, comment_text, created_at)

INNER JOIN recipe AS r
    ON v.recipe_title = r.title

INNER JOIN account AS a
    ON v.username = a.username;
