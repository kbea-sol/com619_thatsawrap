import { callApi } from "../../api/api"

export async function getRecipe(recipe_id) {
    const response = callApi(`/api/recipes/${recipe_id}`)

    console.log("Response:", response)

    if (!response.ok) {
        throw new Error("Failed to fetch recipe");
    }

    const data = await response.json();

    console.log("Recipe data:", data)

    return data;
}