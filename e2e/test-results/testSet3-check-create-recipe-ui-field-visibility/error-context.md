# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: testSet3.spec.js >> check create recipe ui field visibility
- Location: tests/testSet3.spec.js:25:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('combobox', { name: 'Private' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('combobox', { name: 'Private' }) with timeout 5000ms
  - waiting for getByRole('combobox', { name: 'Private' })

```

```yaml
- navigation:
  - heading "That's a wrap!" [level=2]
  - button "Toggle menu": ☰
- main:
  - main:
    - button "Upload image"
    - text: Recipe title
    - textbox "Recipe title":
      - /placeholder: Title...
    - text: Recipe privacy
    - combobox "Recipe privacy":
      - option "Private" [selected]
      - option "Public"
    - heading "Ingredients" [level=2]
    - button "+ Add ingredient"
    - heading "Method" [level=2]
    - button "+ Add step"
    - button "Create recipe"
```

# Test source

```ts
  1  | const { test, expect } = require('../fixtures.js');
  2  | 
  3  | // prepopulating database is done through automatic fixture resetDb
  4  | 
  5  | // login as a user
  6  | // toggle navbar menu & check for login option
  7  | test('login option on navbar', async ({ page }) => {
  8  |     await page.goto('/');
  9  |     await page.getByRole('button', { name: 'Toggle menu' }).click();
  10 |     await expect(page.getByRole('link', { name: 'Login'})).toBeVisible();
  11 | });
  12 | 
  13 | // check login works
  14 | test('check user login', async ({ page }) => {
  15 |     await page.goto('/');
  16 |     await page.getByRole('button', { name: 'Toggle menu' }).click();
  17 |     await page.getByRole('link', { name: 'Login'}).click();
  18 |     await page.getByPlaceholder('Username').fill('testuser');
  19 |     await page.getByPlaceholder('Password').fill('testpass123');
  20 |     await page.getByRole('button', { name: "Login" }).click();
  21 |     await expect(page.getByRole('heading', { name: 'Welcome back' })).not.toBeVisible();
  22 | });
  23 | 
  24 | // check create recipe ui fields are visible
  25 | test('check create recipe ui field visibility', async ({ page }) => {
  26 |     await page.goto('/');
  27 |     await page.getByRole('button', { name: 'Toggle menu' }).click();
  28 |     await page.getByRole('link', { name: 'Login'}).click();
  29 |     await page.getByPlaceholder('Username').fill('testuser');
  30 |     await page.getByPlaceholder('Password').fill('testpass123');
  31 |     await page.getByRole('button', { name: "Login" }).click();
  32 |     await page.getByRole('link', { name: 'Create Recipe'}).click();
  33 |     // close menu
  34 |     await page.getByRole('button', { name: 'Toggle menu' }).click();
  35 | 
  36 |     // check that all fields are visible on the page
  37 |     await expect(page.getByPlaceholder('Title...')).toBeVisible();
  38 |     await expect(page.getByRole('button', { name: 'Upload image' })).toBeVisible();
> 39 |     await expect(page.getByRole('combobox', { name: 'Private' })).toBeVisible();
     |                                                                   ^ Error: expect(locator).toBeVisible() failed
  40 |     await expect(page.getByText('Ingredients')).toBeVisible();
  41 |     await expect(page.getByRole('button', { name: '+ Add ingredient' })).toBeVisible();
  42 |     await expect(page.getByText('Method')).toBeVisible();
  43 |     await expect(page.getByRole('button', { name: '+ Add step' })).toBeVisible();
  44 |     await expect(page.getByRole('button', { name: 'Create recipe' })).toBeVisible();
  45 | });
  46 | 
```