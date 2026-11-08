import { callApi } from "../../../api/api";

async function likeUnlikeRecipe(recipe_id, method_str) {
    console.log(`Like/Unliking Recipe ${recipe_id}`);

    const response = await callApi(`/api/recipes/${recipe_id}/like`, {
        method: method_str,
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include"
    });

    if (!response.success) {
        throw new Error("Failed to like recipe: ", response);
    }

    return await response;
}

export async function likeRecipe(recipe_id) {
    return likeUnlikeRecipe(recipe_id, "PUT")
}

export async function unlikeRecipe(recipe_id) {
    return likeUnlikeRecipe(recipe_id, "DELETE")
}