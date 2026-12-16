const { test, expect } = require('../fixtures.js');

// Log in with the given credentials and close the menu afterwards.
async function login(page, username, password) {
    await page.goto('/');

    const menuButton = page.getByRole('button', { name: 'Toggle menu' });
    const menu = page.locator('.navbar-menu');

    if (!await menu.isVisible()) {
        await menuButton.click();
    }
    await menu.getByRole('link', { name: 'Login' }).click();

    await page.getByPlaceholder('Username').fill(username);
    await page.getByPlaceholder('Password').fill(password);
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL(/\/$/);

    await menuButton.click();
    await expect(menu).toBeHidden();
}

// Open the My Profile page through the account menu and close the menu.
async function openProfilePage(page) {
    const menuButton = page.getByRole('button', { name: 'Toggle menu' });
    const menu = page.locator('.navbar-menu');

    await menuButton.click();
    await menu.getByRole('link', { name: 'My Profile' }).click();

    await expect(page).toHaveURL(/\/profile$/);
    await expect(page.getByRole('heading', { name: 'My Profile' })).toBeVisible();

    await menuButton.click();
    await expect(menu).toBeHidden();
}

// Open the update account details form from the profile view.
async function openUpdateForm(page) {
    await page.getByRole('button', { name: 'Update Profile Information' }).click();
    await expect(page.getByRole('button', { name: 'Update Details' })).toBeVisible();
}

// Verify that the profile view shows the seeded account details and actions.
test('Profile page displays current account details', async ({ page }) => {
    await login(page, 'testuser', 'testpass123');
    await openProfilePage(page);

    await expect(page.getByText('Username: testuser')).toBeVisible();
    await expect(page.getByText('Unit: Metric')).toBeVisible();
    await expect(page.getByText('Theme: Light Mode')).toBeVisible();

    await expect(page.getByRole('button', { name: 'Update Profile Information' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Update Password' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Update Avatar' })).toBeVisible();
});

// Verify that the update form is pre-filled with the current account details.
test('Update form is pre-filled with current details', async ({ page }) => {
    await login(page, 'testuser', 'testpass123');
    await openProfilePage(page);
    await openUpdateForm(page);

    await expect(page.getByPlaceholder('username')).toHaveValue('testuser');
    await expect(page.locator('select[name="units"]')).toHaveValue('metric');
    await expect(page.locator('select[name="theme"]')).toHaveValue('light');
});

// Verify that a user can change their username from the update form.
test('User can update their username', async ({ page }) => {
    await login(page, 'testuser', 'testpass123');
    await openProfilePage(page);
    await openUpdateForm(page);

    await page.getByPlaceholder('username').fill('renameduser');
    await page.getByRole('button', { name: 'Update Details' }).click();

    await expect(page.getByText('Username: renameduser')).toBeVisible();

    const menuButton = page.getByRole('button', { name: 'Toggle menu' });
    const menu = page.locator('.navbar-menu');
    await menuButton.click();
    await expect(menu.locator('.navbar-user')).toHaveText('renameduser');
});

// Verify that a user can switch their units from metric to imperial.
test('User can change units from metric to imperial', async ({ page }) => {
    await login(page, 'testuser', 'testpass123');
    await openProfilePage(page);

    await expect(page.getByText('Unit: Metric')).toBeVisible();

    await openUpdateForm(page);
    await page.locator('select[name="units"]').selectOption('imperial');
    await page.getByRole('button', { name: 'Update Details' }).click();

    await expect(page.getByText('Unit: Imperial')).toBeVisible();
});

// Verify that a user can switch their theme from light to dark mode.
test('User can change theme from light to dark mode', async ({ page }) => {
    await login(page, 'testuser', 'testpass123');
    await openProfilePage(page);

    await expect(page.getByText('Theme: Light Mode')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    await openUpdateForm(page);
    await page.locator('select[name="theme"]').selectOption('dark');
    await page.getByRole('button', { name: 'Update Details' }).click();

    await expect(page.getByText('Theme: Dark Mode')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

// Verify that updated details are saved to the database and persist across sessions.
test('Updated account details persist after logout and login', async ({ page }) => {
    await login(page, 'testuser', 'testpass123');
    await openProfilePage(page);
    await openUpdateForm(page);

    await page.getByPlaceholder('username').fill('renameduser');
    await page.locator('select[name="units"]').selectOption('imperial');
    await page.locator('select[name="theme"]').selectOption('dark');
    await page.getByRole('button', { name: 'Update Details' }).click();

    await expect(page.getByText('Username: renameduser')).toBeVisible();
    await expect(page.getByText('Unit: Imperial')).toBeVisible();
    await expect(page.getByText('Theme: Dark Mode')).toBeVisible();

    const menuButton = page.getByRole('button', { name: 'Toggle menu' });
    const menu = page.locator('.navbar-menu');
    await menuButton.click();
    await menu.getByRole('button', { name: 'Log out' }).click();
    await expect(menu.getByRole('link', { name: 'Login' })).toBeVisible();

    await login(page, 'renameduser', 'testpass123');
    await openProfilePage(page);

    await expect(page.getByText('Username: renameduser')).toBeVisible();
    await expect(page.getByText('Unit: Imperial')).toBeVisible();
    await expect(page.getByText('Theme: Dark Mode')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

// Verify that cancelling the form discards changes and returns to the profile view.
test('Cancel discards changes and returns to the profile view', async ({ page }) => {
    await login(page, 'testuser', 'testpass123');
    await openProfilePage(page);
    await openUpdateForm(page);

    await page.getByPlaceholder('username').fill('renameduser');
    await page.locator('select[name="units"]').selectOption('imperial');
    await page.locator('select[name="theme"]').selectOption('dark');
    await page.getByRole('button', { name: 'Cancel' }).click();

    await expect(page.getByText('Username: testuser')).toBeVisible();
    await expect(page.getByText('Unit: Metric')).toBeVisible();
    await expect(page.getByText('Theme: Light Mode')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

// Verify that submitting the form without any changes shows an error.
test('Submitting without changes shows an error', async ({ page }) => {
    await login(page, 'testuser', 'testpass123');
    await openProfilePage(page);
    await openUpdateForm(page);

    await page.getByRole('button', { name: 'Update Details' }).click();

    await expect(page.locator('.auth-error')).toHaveText('No changes have been made.');
    await expect(page.getByRole('button', { name: 'Update Details' })).toBeVisible();
});

// Verify that blank and invalid usernames are rejected before any request is made.
test('Invalid usernames are rejected', async ({ page }) => {
    await login(page, 'testuser', 'testpass123');
    await openProfilePage(page);
    await openUpdateForm(page);

    await page.getByPlaceholder('username').fill('');
    await page.getByRole('button', { name: 'Update Details' }).click();
    await expect(page.locator('.auth-error')).toHaveText('Username cannot be blank');
    await expect(page.getByRole('button', { name: 'Update Details' })).toBeVisible();

    await page.getByPlaceholder('username').fill('bad$$name');
    await page.getByRole('button', { name: 'Update Details' }).click();
    await expect(page.locator('.auth-error')).toHaveText('Accepted characters are a-z A-Z 0-9 _ -');
    await expect(page.getByRole('button', { name: 'Update Details' })).toBeVisible();
});

// Verify that a username belonging to another account is rejected.
test('Username that already exists is rejected', async ({ page }) => {
    await login(page, 'testuser', 'testpass123');
    await openProfilePage(page);
    await openUpdateForm(page);

    await page.getByPlaceholder('username').fill('otheruser');
    await page.getByRole('button', { name: 'Update Details' }).click();

    await expect(page.locator('.auth-error')).toHaveText('Username already exists');
    await expect(page.getByRole('button', { name: 'Update Details' })).toBeVisible();
});
