const { test, expect } = require('../fixtures.js');
import populateAdditionalRecipes from '../dbScripts/Test1_PopulateAdditionalRecipes.js'

// prepopulating database is done through automatic fixture resetDb

// Additional recipes are required for this test
test.beforeEach(async () => {
    await populateAdditionalRecipes();
});

// Load the home page
test('Load the homepage', async ({page}) => {
    await page.goto('/');
    await expect(page.getByRole('navigation')).toBeVisible();

    await expect(
        page.getByRole('heading', { name: "That's a wrap!" })
    ).toBeVisible();

    await expect(
        page.getByRole('button', { name: 'Toggle menu' })
    ).toBeVisible();

    await expect(
        page.getByRole('heading', { name: 'All recipes' })
    ).toBeVisible();

    await expect(
        page.getByRole('heading', { name: 'Log in to view your recipes and your favourites!' })
    ).toBeVisible();
});

// Carousel is visible
test('All recipes carousel loads correctly', async ({ page }) => {

    await page.goto('/');

    // Locate the All recipes carousel
    const carousel = page.locator('.recipe-card-carousel')
        .filter({
            has: page.getByRole('heading', { name: 'All recipes' })
        });

    const recipeList = carousel.locator('.recipe-card-list');
    const recipeCards = recipeList.locator('.recipe-card-item');

    // Expected recipes from the database seed
    const expectedRecipes = [
        'Public Test Wrap',
        'BBQ Chicken Wraps',
        'Crispy Halloumi Wraps',
        'Spicy Beef Wraps'
    ];

    // Check carousel is visible
    await expect(carousel).toBeVisible();

    // Check expected number of recipes
    await expect(recipeCards).toHaveCount(expectedRecipes.length);

    // Check all expected recipes are displayed in the correct order
    for (let i = 0; i < expectedRecipes.length; i++) {
        await expect(recipeCards.nth(i))
            .toContainText(expectedRecipes[i]);
    }

    // Check that the first recipe is visible
    await expect(recipeCards.first()).toBeInViewport();

    // Check that the last recipe can be brought into view
    await recipeCards.last().scrollIntoViewIfNeeded();

    await expect(recipeCards.last()).toBeInViewport();
});

// Carousel scrolls horizontally
test('All recipes carousel scrolls horizontally', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 720 });
    await page.goto('/');

    const carousel = page.locator('.recipe-card-carousel')
        .filter({
            has: page.getByRole('heading', { name: 'All recipes' })
        });
    const recipeList = carousel.locator('.recipe-card-list');
    const lastRecipe = recipeList.locator('.recipe-card-item').last();

    await expect(lastRecipe).toBeVisible();

    const initialScrollLeft = await recipeList.evaluate(list => list.scrollLeft);
    await lastRecipe.scrollIntoViewIfNeeded();

    await expect.poll(
        () => recipeList.evaluate(list => list.scrollLeft)
    ).toBeGreaterThan(initialScrollLeft);
});

test('Hamburger menu opens and closes', async ({ page }) => {
    await page.goto('/');

    const menuButton = page.getByRole('button', { name: 'Toggle menu' });
    const menu = page.locator('.navbar-menu');

    await expect(menu).toBeHidden();

    await menuButton.click();
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Home' })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Login' })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Register' })).toBeVisible();
    await expect(menu.getByText('Dark Mode')).toBeVisible();
    await expect(menu.getByText('Metric')).toBeVisible();

    await menuButton.click();
    await expect(menu).toBeHidden();
});

test('Guest can log in, access account features, and log out', async ({ page }) => {
    await page.goto('/');

    const menuButton = page.getByRole('button', { name: 'Toggle menu' });
    const menu = page.locator('.navbar-menu');

    await menuButton.click();
    await menu.locator('.navbar-setting')
        .filter({ hasText: 'Dark Mode' })
        .locator('.slider')
        .click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await menu.getByRole('link', { name: 'Login' }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
    await expect(page.getByPlaceholder('Username')).toBeVisible();
    await expect(page.getByPlaceholder('Password')).toBeVisible();
    const loginButton = page.getByRole('button', { name: 'Login' });
    await expect(loginButton).toBeVisible();

    await page.getByPlaceholder('Username').fill('otheruser');
    await page.getByPlaceholder('Password').fill('incorrectpassword');
    await loginButton.click();
    await expect(page.getByText('Incorrect username or password')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);

    await page.getByPlaceholder('Password').fill('testpass123');
    await loginButton.click();
    await expect(page).toHaveURL(/\/$/);

    await expect(
        page.getByRole('heading', { name: 'Your recipes', exact: true })
    ).toBeVisible();
    const userRecipes = page.locator('.recipe-card-carousel')
        .filter({
            has: page.getByRole('heading', { name: 'Your recipes', exact: true })
        });
    await expect(userRecipes.getByText('Private Test Wrap')).toBeVisible();

    await expect(menu).toBeVisible();
    await expect(menu.locator('.navbar-user')).toHaveText('otheruser');
    await expect(menu.getByRole('link', { name: 'My Profile' })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Saved Recipes' })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Create Recipe' })).toBeVisible();
    await expect(menu.getByRole('button', { name: 'Log out' })).toBeVisible();
    await menuButton.click();
    await expect(menu).toBeHidden();

    const allRecipes = page.locator('.recipe-card-carousel')
        .filter({
            has: page.getByRole('heading', { name: 'All recipes' })
        });
    const publicRecipePath = await allRecipes.getByRole('link')
        .filter({ hasText: 'Public Test Wrap' })
        .getAttribute('href');
    const privateRecipePath = await userRecipes.getByRole('link')
        .filter({ hasText: 'Private Test Wrap' })
        .getAttribute('href');

    expect(publicRecipePath).toMatch(/^\/recipes\/\d+$/);
    expect(privateRecipePath).toMatch(/^\/recipes\/\d+$/);

    await page.goto('/create-recipe');
    await expect(page.getByPlaceholder('Title...')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Create recipe' })).toBeVisible();

    await page.goto(`${publicRecipePath}/edit`);
    await expect(page.getByPlaceholder('Title...')).toHaveValue('Public Test Wrap');
    await expect(page.getByRole('button', { name: 'Edit recipe' })).toBeVisible();

    await page.goto(privateRecipePath);
    await expect(page.getByRole('heading', { name: 'Private Test Wrap' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Edit' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Delete' })).toBeVisible();

    await page.goto('/');
    await menuButton.click();
    await expect(menu).toBeVisible();
    await menu.getByRole('button', { name: 'Log out' }).click();
    await expect(menu.getByRole('link', { name: 'Login' })).toBeVisible();
    await expect(
        page.getByRole('heading', { name: 'Log in to view your recipes and your favourites!' })
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'All recipes' })).toBeVisible();
    await expect(
        page.getByRole('heading', { name: 'Your recipes', exact: true })
    ).toBeHidden();
    await expect(page.getByText('Private Test Wrap')).toHaveCount(0);

    await page.reload();
    await expect(
        page.getByRole('heading', { name: 'Log in to view your recipes and your favourites!' })
    ).toBeVisible();
    await menuButton.click();
    await expect(menu.getByRole('link', { name: 'Login' })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'My Profile' })).toHaveCount(0);
});
