const { test, expect } = require('../fixtures.js');
import populateAdditionalRecipes from '../dbScripts/Test1_PopulateAdditionalRecipes.js'

// The database is reset automatically for each test by the shared fixture.
// This test file adds a few extra public and private recipes after that reset.

// Populate the additional recipes before every test in this file. - must be done beforeEach as the database is reset before each test
test.beforeEach(async () => {
    await populateAdditionalRecipes();
});

// Verify that the unauthenticated home page renders its main navigation and headings.
test('Load the homepage', async ({page}) => {
    await page.goto('/');

    // The navigation bar should be present on the page.
    await expect(page.getByRole('navigation')).toBeVisible();

    // Confirm the application title and the primary page heading.
    await expect(
        page.getByRole('heading', { name: "That's a wrap!" })
    ).toBeVisible();

    // The mobile/navigation menu button should always be available.
    await expect(
        page.getByRole('button', { name: 'Toggle menu' })
    ).toBeVisible();

    // Public recipes should be displayed in the All recipes section.
    await expect(
        page.getByRole('heading', { name: 'All recipes' })
    ).toBeVisible();

    // Guest users should be prompted to log in for personal recipe features.
    await expect(
        page.getByRole('heading', { name: 'Log in to view your recipes and your favourites!' })
    ).toBeVisible();
});

// Verify that the All recipes carousel contains the correct seeded recipe cards.
test('All recipes carousel loads correctly', async ({ page }) => {

    await page.goto('/');

    // Locate the carousel by finding the section that contains the All recipes heading.
    const carousel = page.locator('.recipe-card-carousel')
        .filter({
            has: page.getByRole('heading', { name: 'All recipes' })
        });

    // Select the ordered list and its individual recipe-card items.
    const recipeList = carousel.locator('.recipe-card-list');
    const recipeCards = recipeList.locator('.recipe-card-item');

    // These names come from the database seed and should appear in this order.
    const expectedRecipes = [
        'Public Test Wrap',
        'BBQ Chicken Wraps',
        'Crispy Halloumi Wraps',
        'Spicy Beef Wraps'
    ];

    // The carousel itself must be visible.
    await expect(carousel).toBeVisible();

    // Ensure no recipe cards are missing or unexpectedly duplicated.
    await expect(recipeCards).toHaveCount(expectedRecipes.length);

    // Check each recipe name against the expected position in the carousel.
    for (let i = 0; i < expectedRecipes.length; i++) {
        await expect(recipeCards.nth(i))
            .toContainText(expectedRecipes[i]);
    }

    // The first card should initially be visible in the viewport.
    await expect(recipeCards.first()).toBeInViewport();

    // Scroll to the final card and confirm horizontal scrolling reveals it.
    await recipeCards.last().scrollIntoViewIfNeeded();

    await expect(recipeCards.last()).toBeInViewport();
});

// Verify that the All recipes carousel can scroll horizontally on a smaller viewport.
test('All recipes carousel scrolls horizontally', async ({ page }) => {
    // Use a compact viewport so horizontal overflow is applicable.
    await page.setViewportSize({ width: 800, height: 720 });
    await page.goto('/');

    // Locate the All recipes list and use the last card as the scroll target.
    const carousel = page.locator('.recipe-card-carousel')
        .filter({
            has: page.getByRole('heading', { name: 'All recipes' })
        });
    const recipeList = carousel.locator('.recipe-card-list');
    const lastRecipe = recipeList.locator('.recipe-card-item').last();

    // Wait until the target card is considered visible before measuring scroll.
    await expect(lastRecipe).toBeVisible();

    // Record the starting horizontal position, then scroll the list to the last card.
    const initialScrollLeft = await recipeList.evaluate(list => list.scrollLeft);
    await lastRecipe.scrollIntoViewIfNeeded();

    // Poll because smooth or browser-managed scrolling may complete asynchronously.
    await expect.poll(
        () => recipeList.evaluate(list => list.scrollLeft)
    ).toBeGreaterThan(initialScrollLeft);
});

// Verify that the hamburger menu opens, exposes guest options, and closes.
test('Hamburger menu opens and closes', async ({ page }) => {
    await page.goto('/');

    // Keep references to the menu button and menu container for repeated actions.
    const menuButton = page.getByRole('button', { name: 'Toggle menu' });
    const menu = page.locator('.navbar-menu');

    // The menu should start closed.
    await expect(menu).toBeHidden();

    // Open the menu and verify each guest-specific control is available.
    await menuButton.click();
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Home' })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Login' })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Register' })).toBeVisible();
    await expect(menu.getByText('Dark Mode')).toBeVisible();
    await expect(menu.getByText('Metric')).toBeVisible();

    // Clicking the toggle again should close the menu.
    await menuButton.click();
    await expect(menu).toBeHidden();
});

// Verify that a guest can switch the application to dark mode.
test('Guest can toggle dark mode', async ({ page }) => {
    await page.goto('/');

    const menuButton = page.getByRole('button', { name: 'Toggle menu' });
    const menu = page.locator('.navbar-menu');

    // Open the settings menu and click the Dark Mode slider.
    await menuButton.click();
    await menu.locator('.navbar-setting')
        .filter({ hasText: 'Dark Mode' })
        .locator('.slider')
        .click();

    // The application theme is stored on the root HTML element.
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

// Log in with the test user and restore the menu to a closed state.
async function loginAsOtherUser(page) {
    await page.goto('/');

    const menuButton = page.getByRole('button', { name: 'Toggle menu' });
    const menu = page.locator('.navbar-menu');

    // Navigate to the login page from the hamburger menu.
    await menuButton.click();
    await menu.getByRole('link', { name: 'Login' }).click();

    // Submit the known credentials for the secondary test account.
    await page.getByPlaceholder('Username').fill('otheruser');
    await page.getByPlaceholder('Password').fill('testpass123');
    await page.getByRole('button', { name: 'Login' }).click();

    // A successful login should return the user to the home route.
    await expect(page).toHaveURL(/\/$/);

    // Close the menu after login so subsequent tests begin with a consistent UI state.
    await menuButton.click();
    await expect(menu).toBeHidden();
}

// Resolve public and private recipe links from their respective homepage carousels.
async function getRecipePaths(page) {
    const allRecipes = page.locator('.recipe-card-carousel')
        .filter({
            has: page.getByRole('heading', { name: 'All recipes' })
        });
    const userRecipes = page.locator('.recipe-card-carousel')
        .filter({
            has: page.getByRole('heading', { name: 'Your recipes', exact: true })
        });

    return {
        // The public recipe must be reachable from the All recipes carousel.
        publicRecipePath: await allRecipes.getByRole('link')
            .filter({ hasText: 'Public Test Wrap' })
            .getAttribute('href'),
        // The private recipe must be available through the authenticated user's carousel.
        privateRecipePath: await userRecipes.getByRole('link')
            .filter({ hasText: 'Private Test Wrap' })
            .getAttribute('href')
    };
}

// Verify login UI content and reject an invalid username/password combination.
test('Guest sees login UI and incorrect credentials are rejected', async ({ page }) => {
    await page.goto('/');

    const menuButton = page.getByRole('button', { name: 'Toggle menu' });
    const menu = page.locator('.navbar-menu');

    // Open the login form through the guest navigation menu.
    await menuButton.click();
    await menu.getByRole('link', { name: 'Login' }).click();

    // Confirm the login route and required form elements.
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
    await expect(page.getByPlaceholder('Username')).toBeVisible();
    await expect(page.getByPlaceholder('Password')).toBeVisible();

    // Keep a reference to the submit button for the credentials assertions.
    const loginButton = page.getByRole('button', { name: 'Login' });
    await expect(loginButton).toBeVisible();

    // Incorrect credentials should display an error and keep the user on login.
    await page.getByPlaceholder('Username').fill('otheruser');
    await page.getByPlaceholder('Password').fill('incorrectpassword');
    await loginButton.click();
    await expect(page.getByText('Incorrect username or password')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
});

// Verify that a successful login reveals authenticated recipe and account features.
test('User can log in and access account features', async ({ page }) => {
    await loginAsOtherUser(page);

    // Authenticated users should see a Your recipes carousel containing their private recipe.
    await expect(
        page.getByRole('heading', { name: 'Your recipes', exact: true })
    ).toBeVisible();
    const userRecipes = page.locator('.recipe-card-carousel')
        .filter({
            has: page.getByRole('heading', { name: 'Your recipes', exact: true })
        });
    await expect(userRecipes.getByText('Private Test Wrap')).toBeVisible();

    // Open the account menu and verify the user identity and account actions.
    const menuButton = page.getByRole('button', { name: 'Toggle menu' });
    const menu = page.locator('.navbar-menu');
    await menuButton.click();
    await expect(menu).toBeVisible();
    await expect(menu.locator('.navbar-user')).toHaveText('otheruser');
    await expect(menu.getByRole('link', { name: 'My Profile' })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Saved Recipes' })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Create Recipe' })).toBeVisible();
    await expect(menu.getByRole('button', { name: 'Log out' })).toBeVisible();
});

// Verify that an authenticated user can reach create, edit, and private recipe views.
test('Authenticated user can create, edit, and view recipes', async ({ page }) => {
    await loginAsOtherUser(page);

    // Obtain stable route links for a public and a private recipe.
    const { publicRecipePath, privateRecipePath } = await getRecipePaths(page);

    // Both links should point to numeric recipe detail routes.
    expect(publicRecipePath).toMatch(/^\/recipes\/\d+$/);
    expect(privateRecipePath).toMatch(/^\/recipes\/\d+$/);

    // The create page should be available and expose its create form.
    await page.goto('/create-recipe');
    await expect(page.getByPlaceholder('Title...')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Create recipe' })).toBeVisible();

    // The public recipe edit route should load existing values and an edit action.
    await page.goto(`${publicRecipePath}/edit`);
    await expect(page.getByPlaceholder('Title...')).toHaveValue('Public Test Wrap');
    await expect(page.getByRole('button', { name: 'Edit recipe' })).toBeVisible();

    // The private recipe detail page should expose owner-only edit and delete controls.
    await page.goto(privateRecipePath);
    await expect(page.getByRole('heading', { name: 'Private Test Wrap' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Edit' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Delete' })).toBeVisible();
});

// Verify that logout removes account UI and that guests cannot access protected resources.
test('Guest cannot access user-only pages or a private recipe after logout', async ({ page }) => {
    await loginAsOtherUser(page);

    // Capture routes while authenticated so they can be tested after logout.
    const { publicRecipePath, privateRecipePath } = await getRecipePaths(page);
    expect(publicRecipePath).toMatch(/^\/recipes\/\d+$/);
    expect(privateRecipePath).toMatch(/^\/recipes\/\d+$/);

    const menuButton = page.getByRole('button', { name: 'Toggle menu' });
    const menu = page.locator('.navbar-menu');

    // Log out through the account menu.
    await menuButton.click();
    await menu.getByRole('button', { name: 'Log out' }).click();

    // The guest menu and home-page prompts should replace authenticated UI.
    await expect(menu.getByRole('link', { name: 'Login' })).toBeVisible();
    await expect(
        page.getByRole('heading', { name: 'Log in to view your recipes and your favourites!' })
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'All recipes' })).toBeVisible();
    await expect(
        page.getByRole('heading', { name: 'Your recipes', exact: true })
    ).toHaveCount(0);
    await expect(page.getByText('Private Test Wrap')).toHaveCount(0);

    // Reloading should preserve guest state and not restore private account content.
    await page.reload();
    await expect(
        page.getByRole('heading', { name: 'Log in to view your recipes and your favourites!' })
    ).toBeVisible();
    await menuButton.click();
    await expect(menu.getByRole('link', { name: 'Login' })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'My Profile' })).toHaveCount(0);

    // Protected create and edit routes should redirect guests to the home page.
    await page.goto('/create-recipe');
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByPlaceholder('Title...')).toHaveCount(0);

    await page.goto(`${publicRecipePath}/edit`);
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByPlaceholder('Title...')).toHaveCount(0);

    // Requesting the private recipe directly should return a forbidden response.
    const privateRecipeId = privateRecipePath.split('/').pop();
    const privateRecipeResponse = page.waitForResponse(response =>
        new URL(response.url()).pathname === `/api/recipes/${privateRecipeId}`
    );
    await page.goto(privateRecipePath);
    expect((await privateRecipeResponse).status()).toBe(403);
    await expect(page.getByRole('heading', { name: 'Private Test Wrap' })).toHaveCount(0);
});
