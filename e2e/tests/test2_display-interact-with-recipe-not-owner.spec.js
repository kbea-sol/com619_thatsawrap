const { test, expect } = require('../fixtures.js');

async function checkRecipe1PageElements(page) {
    await expect(page).toHaveURL('/recipes/1');
    await expect(page.getByRole('heading', { name: 'Public Test Wrap' })).toBeVisible();

    const recipeImage = page.getByRole('img', { name: 'Public Test Wrap' });
    await expect(recipeImage).toBeVisible();
    await expect(recipeImage).not.toHaveJSProperty('naturalWidth', 0);

    const ingredients = page.locator('.Ingredients');
    await expect(ingredients.getByRole('heading', { name: 'Ingredients' })).toBeVisible();
    await expect(ingredients.locator('li')).toHaveCount(2);
    await expect(ingredients.getByText('200g Chicken')).toBeVisible();
    await expect(ingredients.getByText('2 Tortilla Wraps')).toBeVisible();

    const chickenCheckbox = ingredients.getByRole('checkbox', { name: '200g Chicken' });
    await chickenCheckbox.check();
    await expect(chickenCheckbox).toBeChecked();

    const method = page.locator('.Method');
    await expect(method.getByRole('heading', { name: 'Method' })).toBeVisible();
    await expect(method.locator('li')).toHaveCount(2);
    await expect(method.getByText('Cook the chicken until golden and fully cooked.')).toBeVisible();
    await expect(method.getByText('Place the chicken in the tortilla and roll tightly.')).toBeVisible();

    const recipeActions = page.locator('.RecipeActions');
    await expect(recipeActions.getByRole('button', { name: 'Favourite' })).toBeVisible();
    await expect(recipeActions.getByRole('button', { name: /^Like \(\d+\)$/ })).toBeVisible();
    await expect(recipeActions.getByRole('button', { name: 'Edit' })).toHaveCount(0);
    await expect(recipeActions.getByRole('button', { name: 'Delete' })).toHaveCount(0);

    const commentsSection = page.locator('.CommentsSection').last();
    await expect(commentsSection.getByRole('heading', { name: 'Comments' })).toBeVisible();
    await expect(commentsSection.getByText('Test comment.')).toBeVisible();
    await expect(commentsSection.getByText('otheruser')).toBeVisible();
    await expect(commentsSection.getByRole('button', { name: 'Edit' })).toHaveCount(0);
    await expect(commentsSection.getByRole('button', { name: 'Delete' })).toHaveCount(0);

    await expect(commentsSection.getByRole('heading', { name: 'Add Comment' })).toBeVisible();
    await expect(commentsSection.getByPlaceholder('Add your comment here...')).toBeVisible();
    await expect(commentsSection.getByRole('button', { name: 'Post' })).toBeVisible();
}

async function checkLoginAndNavigateBackToRecipe(page, recipePath) {
    await expect(page).toHaveURL('/login');
    await page.goto(recipePath);
    await expect(page).toHaveURL(recipePath);
    await expect(page.getByRole('heading', { name: 'Public Test Wrap' })).toBeVisible();
}

test('non-owner can view a recipe selected from the home page', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'All recipes' })).toBeVisible();

    const allRecipesCarousel = page.locator('.recipe-card-carousel').filter({
        has: page.getByRole('heading', { name: 'All recipes' })
    });
    const publicRecipeLink = allRecipesCarousel.getByRole('link', {
        name: 'Public Test Wrap'
    });

    await expect(publicRecipeLink).toBeVisible();
    await publicRecipeLink.click();

    await checkRecipe1PageElements(page);

});

test('guest is prompted to log in before interacting with a recipe', async ({ page }) => {
    const recipePath = '/recipes/1';

    await page.goto(recipePath);
    await expect(page.getByRole('heading', { name: 'Public Test Wrap' })).toBeVisible();

    await page.getByRole('button', { name: 'Favourite' }).click();
    await checkLoginAndNavigateBackToRecipe(page, recipePath);

    await page.getByRole('button', { name: /^Like \(/ }).click();
    await checkLoginAndNavigateBackToRecipe(page, recipePath);

    await page.getByPlaceholder('Add your comment here...').fill('Guest comment attempt');
    await page.getByRole('button', { name: 'Post' }).click();
    await checkLoginAndNavigateBackToRecipe(page, recipePath);
});

test('guest can toggle ingredient units from the hamburger menu', async ({ page }) => {
    await page.goto('/recipes/1');
    await expect(page.getByRole('heading', { name: 'Public Test Wrap' })).toBeVisible();

    const ingredients = page.locator('.Ingredients');
    await expect(ingredients.getByText('200g Chicken')).toBeVisible();

    const menuButton = page.getByRole('button', { name: 'Toggle menu' });
    const menu = page.locator('.navbar-menu');
    const unitToggle = menu.getByRole('checkbox', { name: 'Toggle unit type' });

    await menuButton.click();
    await expect(unitToggle).toBeChecked();
    await menu.locator('.navbar-setting')
        .filter({ hasText: 'Metric' })
        .locator('.slider')
        .click();
    await expect(unitToggle).not.toBeChecked();
    await menuButton.click();

    await expect(ingredients.getByText('7.05oz Chicken')).toBeVisible();

    await menuButton.click();
    await menu.locator('.navbar-setting')
        .filter({ hasText: 'Metric' })
        .locator('.slider')
        .click();
    await expect(unitToggle).toBeChecked();
    await menuButton.click();

    await expect(ingredients.getByText('200g Chicken')).toBeVisible();
});

test('guest can open registration, form errors gracefully and user can register successfully', async ({ page }) => {
    const recipePath = '/recipes/1';

    await page.goto(recipePath);
    await expect(page.getByRole('heading', { name: 'Public Test Wrap' })).toBeVisible();

    await page.getByRole('button', { name: 'Toggle menu' }).click();
    await page.getByRole('link', { name: 'Register' }).click();
    await expect(page).toHaveURL('/register');
    await expect(page.getByRole('heading', { name: 'Create Account' })).toBeVisible();

    const username = page.getByPlaceholder('Enter your username');
    const password = page.getByPlaceholder('Enter your password');
    const confirmPassword = page.getByPlaceholder('Confirm Password');
    const signUpButton = page.getByRole('button', { name: 'Sign Up' });

    await password.fill('testpass321');
    await confirmPassword.fill('testpass321');
    await signUpButton.click();
    await expect(page.getByText('Username cannot be blank')).toBeVisible();

    await username.fill('newwrapuser');
    await password.fill('');
    await signUpButton.click();
    await expect(page.getByText('Password must contain at least 6 characters')).toBeVisible();

    await password.fill('testpass321');
    await confirmPassword.fill('');
    await signUpButton.click();
    await expect(page.getByText('Please ensure required fields match')).toBeVisible();

    await username.fill('testuser');
    await confirmPassword.fill('testpass321');
    await signUpButton.click();
    await expect(page.getByText('Username already exists')).toBeVisible();

    await username.fill('newwrapuser');
    await password.fill('newpass123');
    await confirmPassword.fill('newpass123');
    await signUpButton.click();

    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { name: 'All recipes' })).toBeVisible();
});

test('non-owner can like, comment, and favourite a recipe', async ({ page }) => {
    await page.goto('/login');
    await page.getByPlaceholder('Username').fill('testuser');
    await page.getByPlaceholder('Password').fill('testpass123');
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL('/');

    // Confirm the user is logged in before starting the recipe checks.
    const menuButton = page.getByRole('button', { name: 'Toggle menu' });
    const menu = page.locator('.navbar-menu');
    await menuButton.click();
    const profileLink = menu.getByRole('link', { name: 'My Profile' });
    await expect(profileLink).toBeVisible();
    await menuButton.click();

    await page.goto('/recipes/1');
    await checkRecipe1PageElements(page);

    const recipeActions = page.locator('.RecipeActions');
    const likeButton = recipeActions.getByRole('button', { name: /^Like \(\d+\)$/ });

    // Like the recipe and verify the button text updates.
    await expect(likeButton).toHaveText('Like (1)');
    await likeButton.click();
    await expect(
        recipeActions.getByRole('button', { name: 'Unlike (2)' })
    ).toBeVisible();

    const commentsSection = page.locator('.CommentsSection').last();
    const commentInput = commentsSection.getByPlaceholder('Add your comment here...');
    const originalComment = 'Test comment before edit';
    const editedComment = 'Test comment after edit';

    // Add a comment and verify the form clears and the comment appears.
    await commentInput.fill(originalComment);
    await commentsSection.getByRole('button', { name: 'Post' }).click();
    await expect(commentInput).toHaveValue('');

    const originalCommentCard = commentsSection.locator('.Comment').filter({
        hasText: originalComment
    });
    await expect(originalCommentCard).toBeVisible();
    await expect(originalCommentCard.getByText('testuser')).toBeVisible();

    // Edit the comment and verify the edit popup and updated text.
    await originalCommentCard.getByRole('button', { name: 'Edit' }).click();
    const editPopup = page.locator('.EditCommentPopup');
    await expect(editPopup).toBeVisible();
    const editCommentInput = editPopup.getByRole('textbox');
    await expect(editCommentInput).toHaveValue(originalComment);
    await editCommentInput.fill(editedComment);
    await editPopup.getByRole('button', { name: 'Save' }).click();
    await expect(editPopup).toHaveCount(0);

    const editedCommentCard = commentsSection.locator('.Comment').filter({
        hasText: editedComment
    });
    await expect(editedCommentCard).toBeVisible();

    // Refresh and verify the edited comment and Like state are unchanged.
    await page.reload();
    await expect(page).toHaveURL('/recipes/1');
    await expect(page.getByRole('heading', { name: 'Public Test Wrap' })).toBeVisible();
    await expect(page.locator('.RecipeActions').getByRole('button', { name: 'Unlike (2)' }))
        .toBeVisible();
    const refreshedComments = page.locator('.CommentsSection').last();
    await expect(refreshedComments.getByText(editedComment)).toBeVisible();
    await expect(refreshedComments.getByText(originalComment)).toHaveCount(0);

    // Delete the edited comment and verify it disappears without reloading.
    const updatedComments = page.locator('.CommentsSection').last();
    const updatedCommentCard = updatedComments.locator('.Comment').filter({
        hasText: editedComment
    });
    await updatedCommentCard.getByRole('button', { name: 'Delete' }).click();
    await expect(updatedComments.getByText(editedComment)).toHaveCount(0);

    await page.locator('.RecipeActions').getByRole('button', { name: 'Favourite' }).click();
    await expect(
        page.locator('.RecipeActions').getByRole('button', { name: 'Unfavourite' })
    ).toBeVisible();

    // Refresh and verify the deletion, Like, and Favourite states are unchanged.
    await page.reload();
    await expect(page).toHaveURL('/recipes/1');
    await expect(page.getByRole('heading', { name: 'Public Test Wrap' })).toBeVisible();
    await expect(page.locator('.RecipeActions').getByRole('button', { name: 'Unlike (2)' }))
        .toBeVisible();
    await expect(page.locator('.RecipeActions').getByRole('button', { name: 'Unfavourite' }))
        .toBeVisible();
    const commentsAfterRefresh = page.locator('.CommentsSection').last();
    await expect(commentsAfterRefresh.getByText(editedComment)).toHaveCount(0);
    await expect(commentsAfterRefresh.getByText('Test comment.')).toBeVisible();

    // Verify the recipe appears in the home-page favourites carousel.
    await menuButton.click();
    await menu.getByRole('link', { name: 'Home' }).click();
    await expect(page).toHaveURL('/');

    const favouritesCarousel = page.locator('.recipe-card-carousel').filter({
        has: page.getByRole('heading', { name: 'Your FAVOURITE recipes' })
    });
    await expect(
        favouritesCarousel.getByRole('link', { name: 'Public Test Wrap' })
    ).toBeVisible();
});
