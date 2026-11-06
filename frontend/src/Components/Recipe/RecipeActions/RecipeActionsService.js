export async function likeRecipe(recipe_id) {
    const response = await fetch(`/api/recipes/${recipe_id}/like`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include"
    });

    if (!response.ok) {
        throw new Error("Failed to like recipe");
    }

    return await response.json();
}