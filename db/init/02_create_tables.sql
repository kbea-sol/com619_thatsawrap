-- CREATE TABLES --

-- 0FK

CREATE TABLE account (
    account_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    pfp_blob BYTEA,
    created_at TIMESTAMP NOT NULL,
    dark_mode BOOLEAN NOT NULL,
    units UNITS_TYPE NOT NULL DEFAULT ('metric')
);

CREATE TABLE measurement_unit (
    measurement_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    measurement_name TEXT NOT NULL UNIQUE,
    metric_unit TEXT NOT NULL,
    imperial_unit TEXT NOT NULL,
    metric_to_imperial REAL NOT NULL
);

-- 1FK

-- ingredient
CREATE TABLE ingredient (
    ingredient_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    ingredient_name TEXT NOT NULL,
    measurement_id INTEGER NOT NULL
    REFERENCES measurement_unit (measurement_id),

    CONSTRAINT unique_ingredient_measurement
    UNIQUE (ingredient_name, measurement_id)
);

CREATE TABLE recipe (
    recipe_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    created_by_account INTEGER NOT NULL
    REFERENCES account (account_id),
    title TEXT NOT NULL,
    recipe_image BYTEA,
    is_private BOOLEAN NOT NULL
);

-- 2FK


CREATE TABLE recipe_ingredient (
    recipe_id INTEGER NOT NULL
    REFERENCES recipe (recipe_id) ON DELETE CASCADE,
    ingredient_id INTEGER NOT NULL
    REFERENCES ingredient (ingredient_id),
    --Round metric quantity to 2dp
    metric_quantity NUMERIC(12,2) NOT NULL CHECK (metric_quantity > 0),
    sort_order INTEGER NOT NULL CHECK (sort_order > 0),
    PRIMARY KEY (recipe_id, ingredient_id)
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
    favourited_at TIMESTAMP NOT NULL,
    PRIMARY KEY (recipe_id, account_id)
);

CREATE TABLE recipe_like (
    recipe_id INTEGER NOT NULL
    REFERENCES recipe (recipe_id) ON DELETE CASCADE,
    account_id INTEGER NOT NULL
    REFERENCES account (account_id),
    liked_at TIMESTAMP NOT NULL,
    PRIMARY KEY (recipe_id, account_id)
);

CREATE TABLE comment (
    comment_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    recipe_id INTEGER NOT NULL
    REFERENCES recipe (recipe_id) ON DELETE CASCADE,
    account_id INTEGER NOT NULL
    REFERENCES account (account_id),
    comment_text TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL
);
