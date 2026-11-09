import {interactWithRecipe} from "../RecipeActions/RecipeActionsService"

export async function addComment(recipe_id, comment_text) {
    return await interactWithRecipe(
        recipe_id,
        "POST",
        "/comments",
        { comment_text: comment_text }
    );
}