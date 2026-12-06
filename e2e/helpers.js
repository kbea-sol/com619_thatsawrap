export async function login(page, username, password) {
    await page.goto('/');
    await page.getByRole('button', { name: 'Toggle menu' }).click();
<<<<<<< HEAD
    await page.getByRole('link', { name: 'Login'}).click();
    await page.getByPlaceholder('Username').fill(username);
    await page.getByPlaceholder('Password').fill(password);
    await page.getByRole('button', { name: "Login" }).click();
=======
    await page.getByRole('link', { name: 'Login' }).click();
    await page.getByPlaceholder('Username').fill(username);
    await page.getByPlaceholder('Password').fill(password);
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page.getByRole('heading', { name: 'Welcome back' })).not.toBeVisible();
>>>>>>> 052eb12cc6fd67ea9b3eb6e8c0cf59804bfaba12
}