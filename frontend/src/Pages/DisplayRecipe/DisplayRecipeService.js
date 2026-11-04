import { callApi } from "../../api/api"

export async function getRecipe(recipe_id) {
    const data = await callApi(`/api/recipes/${recipe_id}`)

    if (!response.ok) {
        throw new Error("Failed to fetch recipe");
    }

    console.log("Recipe data:", data)

    return data;
}