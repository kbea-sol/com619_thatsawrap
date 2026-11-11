CREATE OR REPLACE VIEW recipe_ingredients_view AS
SELECT
    ri.recipe_id,
    i.ingredient_id,
    i.ingredient_name,
    ri.sort_order,
    mu.metric_unit,
    mu.imperial_unit,
    ri.metric_quantity,
    ROUND(ri.metric_quantity * mu.metric_to_imperial)::integer AS imperial_quantity
FROM recipe_ingredient ri
JOIN ingredient i
    ON ri.ingredient_id = i.ingredient_id
JOIN measurement_unit mu
    ON i.measurement_id = mu.measurement_id;