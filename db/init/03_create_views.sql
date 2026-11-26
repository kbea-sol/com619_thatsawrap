CREATE OR REPLACE VIEW recipe_ingredients_view AS
SELECT
    ri.recipe_id,
    i.ingredient_id,
    i.ingredient_name,
    ri.sort_order,
    mu.metric_unit,
    mu.imperial_unit,
    ri.metric_quantity,
    GREATEST(1, ROUND(ri.metric_quantity * mu.metric_to_imperial))::integer
        AS imperial_quantity
FROM recipe_ingredient AS ri
INNER JOIN ingredient AS i
    ON ri.ingredient_id = i.ingredient_id
INNER JOIN measurement_unit AS mu
    ON i.measurement_id = mu.measurement_id;
