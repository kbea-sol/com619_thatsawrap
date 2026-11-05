import { callApi } from "../../api/api"

export async function getRecipe(recipe_id) {
    const data = await callApi(`/api/recipes/${recipe_id}`)

    console.log("Recipe data:", data)

    return data;
}