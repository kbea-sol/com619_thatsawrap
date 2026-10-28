--  DROP TABLES --
-- Example: DROP TABLE IF EXISTS table_name
--2FK
DROP TABLE IF EXISTS recipe_ingredient;
DROP TABLE IF EXISTS recipe_step;
DROP TABLE IF EXISTS recipe_like;
DROP TABLE IF EXISTS favourite;
DROP TABLE IF EXISTS comment;
--1FK
DROP TABLE IF EXISTS recipe;
--0FK
DROP TABLE IF EXISTS ingredient;
DROP TABLE IF EXISTS account;

-- CREATE TABLES --

-- 0FK

-- ingredient
CREATE TABLE ingredient (
    ingredient_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE
);

CREATE TABLE account (
    account_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(120) NOT NULL,
    pfp_blob BYTEA,
    created_at TIMESTAMP NOT NULL,
    dark_mode BOOLEAN NOT NULL,
    units VARCHAR(20) NOT NULL
);

-- 1FK

CREATE TABLE recipe (
    recipe_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    created_by_account INTEGER NOT NULL REFERENCES account(account_id),
    title VARCHAR(200) NOT NULL UNIQUE,
    image BYTEA,
    is_private BOOLEAN NOT NULL
);

-- 2FK

CREATE TABLE recipe_ingredient(
    recipe_id INTEGER NOT NULL REFERENCES recipe(recipe_id),
    ingredient_id INTEGER NOT NULL REFERENCES ingredient(ingredient_id),
    quantity INTEGER NOT NULL,
    sort_order INTEGER NOT NULL,
    PRIMARY KEY(recipe_id, ingredient_id)
);

CREATE TABLE recipe_step(
    recipe_id INTEGER NOT NULL REFERENCES recipe(recipe_id),
    step_number INTEGER NOT NULL,
    instruction TEXT,
    PRIMARY KEY(recipe_id, step_number)
);

CREATE TABLE favourite(
    recipe_id INTEGER NOT NULL REFERENCES recipe(recipe_id),
    account_id INTEGER NOT NULL REFERENCES account(account_id),
    favourited_at TIMESTAMP NOT NULL,
    PRIMARY KEY(recipe_id, account_id)
);

CREATE TABLE recipe_like(
    recipe_id INTEGER NOT NULL REFERENCES recipe(recipe_id),
    account_id INTEGER NOT NULL REFERENCES account(account_id),
    liked_at TIMESTAMP NOT NULL,
    PRIMARY KEY(recipe_id, account_id)
);

CREATE TABLE comment(
    comment_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    recipe_id INTEGER NOT NULL REFERENCES recipe(recipe_id),
    account_id INTEGER NOT NULL REFERENCES account(account_id),
    comment_text TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL
);