const { test, expect } = require('../fixtures.js');

// prepopulating database is done through automatic fixture resetDb

// login as a user
// toggle navbar menu & check for login option
test('login option on navbar', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Toggle menu' }).click();
    await expect(page.getByRole('link', { name: 'Login'})).toBeVisible();
});

// check login works
test('check user login', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Toggle menu' }).click();
    await page.getByRole('link', { name: 'Login'}).click();
    await page.getByPlaceholder('Username').fill('testuser');
    await page.getByPlaceholder('Password').fill('testpass123');
    await page.getByRole('button', { name: "Login" }).click();
    await expect(page.getByRole('heading', { name: 'Welcome back' })).not.toBeVisible();
});

test('logged in user can create a recipe', async ({ page }) => {
    // log in and go to create recipe page
    await page.goto('/');
    await page.getByRole('button', { name: 'Toggle menu' }).click();
    await page.getByRole('link', { name: 'Login'}).click();
    await page.getByPlaceholder('Username').fill('testuser');
    await page.getByPlaceholder('Password').fill('testpass123');
    await page.getByRole('button', { name: "Login" }).click();
    await page.getByRole('link', { name: 'Create Recipe'}).click();
    // close menu
    await page.getByRole('button', { name: 'Toggle menu' }).click();

    // check that all fields are visible on the page
    await expect(page.getByPlaceholder('Title...')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Upload image' })).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Private' })).selectOption('false');
    await expect(page.getByText('Ingredients')).toBeVisible();
    await expect(page.getByRole('button', { name: '+ Add ingredient' })).toBeVisible();
    await expect(page.getByText('Method')).toBeVisible();
    await expect(page.getByRole('button', { name: '+ Add step' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Create recipe' })).toBeVisible();
});
