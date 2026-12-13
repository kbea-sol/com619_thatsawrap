CREATE TYPE UNITS_TYPE AS ENUM (
    'metric',
    'imperial'
);

CREATE TABLE account (
    account_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL CHECK (LENGTH(password_hash) > 0),
    pfp_blob BYTEA,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    dark_mode BOOLEAN NOT NULL DEFAULT FALSE,
    units UNITS_TYPE NOT NULL DEFAULT ('metric')
);

CREATE TABLE measurement_unit (
    measurement_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    measurement_name TEXT NOT NULL UNIQUE,
    metric_unit TEXT NOT NULL,
    imperial_unit TEXT NOT NULL,
    metric_to_imperial NUMERIC NOT NULL CHECK (metric_to_imperial > 0)
);

-- 1FK

-- ingredient
CREATE TABLE ingredient (
    ingredient_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    ingredient_name TEXT NOT NULL CHECK (LENGTH(TRIM(ingredient_name)) > 0),
    measurement_id INTEGER NOT NULL
    REFERENCES measurement_unit (measurement_id),

    CONSTRAINT unique_ingredient_measurement
    UNIQUE (ingredient_name, measurement_id)
);

CREATE TABLE recipe (
    recipe_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    created_by_account INTEGER NOT NULL
    REFERENCES account (account_id),
    title TEXT NOT NULL CHECK (LENGTH(TRIM(title)) > 0),
    recipe_image BYTEA,
    is_private BOOLEAN NOT NULL DEFAULT FALSE
);

-- 2FK


CREATE TABLE recipe_ingredient (
    recipe_id INTEGER NOT NULL
    REFERENCES recipe (recipe_id) ON DELETE CASCADE,
    ingredient_id INTEGER NOT NULL
    REFERENCES ingredient (ingredient_id),
    --Round metric quantity to 2dp
    metric_quantity NUMERIC(12, 2) NOT NULL CHECK (metric_quantity > 0),
    sort_order INTEGER NOT NULL CHECK (sort_order > 0),
    PRIMARY KEY (recipe_id, ingredient_id),

    UNIQUE (recipe_id, sort_order)
);

CREATE TABLE recipe_step (
    recipe_id INTEGER NOT NULL
    REFERENCES recipe (recipe_id) ON DELETE CASCADE,
    step_number INTEGER NOT NULL CHECK (step_number > 0),
    instruction TEXT,
    PRIMARY KEY (recipe_id, step_number)
);

CREATE TABLE favourite (
    recipe_id INTEGER NOT NULL
    REFERENCES recipe (recipe_id) ON DELETE CASCADE,
    account_id INTEGER NOT NULL
    REFERENCES account (account_id),
    favourited_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (recipe_id, account_id)
);

CREATE TABLE recipe_like (
    recipe_id INTEGER NOT NULL
    REFERENCES recipe (recipe_id) ON DELETE CASCADE,
    account_id INTEGER NOT NULL
    REFERENCES account (account_id),
    liked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (recipe_id, account_id)
);

CREATE TABLE comment (
    comment_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    recipe_id INTEGER NOT NULL
    REFERENCES recipe (recipe_id) ON DELETE CASCADE,
    account_id INTEGER NOT NULL
    REFERENCES account (account_id),
    comment_text TEXT NOT NULL CHECK (LENGTH(TRIM(comment_text)) > 0),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE OR REPLACE VIEW recipe_ingredients_view AS
SELECT
    ri.recipe_id,
    i.ingredient_id,
    i.ingredient_name,
    ri.sort_order,
    mu.metric_unit,
    mu.imperial_unit,
    ri.metric_quantity,
    ROUND(
        (ri.metric_quantity * mu.metric_to_imperial)::numeric, 2
    ) AS imperial_quantity
FROM recipe_ingredient AS ri
INNER JOIN ingredient AS i
    ON ri.ingredient_id = i.ingredient_id
INNER JOIN measurement_unit AS mu
    ON i.measurement_id = mu.measurement_id;
