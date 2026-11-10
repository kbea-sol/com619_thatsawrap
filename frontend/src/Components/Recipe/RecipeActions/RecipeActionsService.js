import { callApi } from "../../../api/api";

export async function interactWithRecipe(recipe_id, method_str, endpoint, requestBody=null) {
    console.log(`${method_str} /api/recipes/${recipe_id}${endpoint}`);

    const response = await callApi(`/api/recipes/${recipe_id}${endpoint}`, {
        method: method_str,
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        ...(requestBody && {
            body: JSON.stringify(requestBody)
        })
    });

    if (!response.success) {
        throw new Error("Failed to like recipe: ", response);
    }

    return await response;
}

export async function likeRecipe(recipe_id) {
    return interactWithRecipe(recipe_id, "PUT", "/like")
}

export async function unlikeRecipe(recipe_id) {
    return interactWithRecipe(recipe_id, "DELETE", "/like")
}

export async function favouriteRecipe(recipe_id) {
    return interactWithRecipe(recipe_id, "PUT", "/favourite")
}

export async function unfavouriteRecipe(recipe_id) {
    return interactWithRecipe(recipe_id, "DELETE", "/favourite")
}

export async function deleteRecipe(recipe_id) {
    return interactWithRecipe(recipe_id, "DELETE", "")
}