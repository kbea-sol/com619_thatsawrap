const { test, expect } = require('../../fixtures.js');
import { login }from '../../helpers.js'
import path from 'path'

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
    await login(page, 'testuser', 'testpass123')
});

test('logged in user can create a recipe', async ({ page }) => {

    // log in and go to create recipe page
    await login(page, 'testuser', 'testpass123')

    // go to Create Recipe page 
    await page.getByRole('link', { name: 'Create Recipe'}).click();

    // close menu
    await page.getByRole('button', { name: 'Toggle menu' }).click();

    // interact with elements on the page
    await page.getByPlaceholder('Title...').fill("Test Wrap");
    await page.getByRole('combobox', { name: 'Privacy' }).selectOption('private');
    await page.getByRole('button', { name: '+ Add ingredient' }).click();
    await page.getByPlaceholder('Ingredient 1').fill("Wrap");
    await page.getByPlaceholder('Quantity').fill("1");
    await page.getByRole('combobox', { name: 'Measurement for ingredient 1' }).selectOption('g');
    await page.getByRole('button', { name: '+ Add step' }).click();
    await page.getByPlaceholder('Step 1').fill("Wrap it up")

    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'Upload image' }).click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles(path.join(__dirname, '../Yorkshire-Pudding-Roast-Wraps.jpg'));

    // create recipe
    await page.getByRole('button', { name: 'Create recipe' }).click();

    // if successful, the app should navigate the user to the display recipe page for this recipe
    
    await expect(page.getByRole('heading', {name: 'Test Wrap'})).toBeVisible();
    await expect(page.getByText('1g Wrap'));
    await expect(page.getByText('Wrap it up'))

    // check image is on the page and loaded
    const image = page.getByRole('img', { name: 'Test Wrap' });
    await expect(image).toBeVisible();
    await expect(image).not.toHaveJSProperty('naturalWidth', 0);

});

// the next test check that an error appears if the user doesn't enter a value for any of the ui elements

test('no title errors', async ({ page }) => {

    // log in and go to create recipe page
    await login(page, 'testuser', 'testpass123')

    // go to Create Recipe page 
    await page.getByRole('link', { name: 'Create Recipe'}).click();

    // close menu
    await page.getByRole('button', { name: 'Toggle menu' }).click();

    // interact with elements on the page
    await page.getByRole('combobox', { name: 'Privacy' }).selectOption('private');
    await page.getByRole('button', { name: '+ Add ingredient' }).click();
    await page.getByPlaceholder('Ingredient 1').fill("Wrap");
    await page.getByPlaceholder('Quantity').fill("1");
    await page.getByRole('combobox', { name: 'Measurement for ingredient 1' }).selectOption('g');
    await page.getByRole('button', { name: '+ Add step' }).click();
    await page.getByPlaceholder('Step 1').fill("Wrap it up")

    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'Upload image' }).click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles(path.join(__dirname, '../Yorkshire-Pudding-Roast-Wraps.jpg'));

    // create recipe
    await page.getByRole('button', { name: 'Create recipe' }).click();

    // error should show
    await expect(page.getByRole('heading', {name: 'Test Wrap'})).toBeHidden;

});

test('no ingredient errors', async ({ page }) => {

    // log in and go to create recipe page
    await login(page, 'testuser', 'testpass123')

    // go to Create Recipe page 
    await page.getByRole('link', { name: 'Create Recipe'}).click();

    // close menu
    await page.getByRole('button', { name: 'Toggle menu' }).click();

    // interact with elements on the page
    await page.getByPlaceholder('Title...').fill("Test Wrap");
    await page.getByRole('combobox', { name: 'Privacy' }).selectOption('private');
    await page.getByRole('button', { name: '+ Add step' }).click();
    await page.getByPlaceholder('Step 1').fill("Wrap it up")

    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'Upload image' }).click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles(path.join(__dirname, '../Yorkshire-Pudding-Roast-Wraps.jpg'));

    // create recipe
    await page.getByRole('button', { name: 'Create recipe' }).click();
    
    // error should show
    await expect(page.getByRole('heading', {name: 'Test Wrap'})).toBeHidden;

});

test('no steps errors', async ({ page }) => {

    // log in and go to create recipe page
    await login(page, 'testuser', 'testpass123')

    // go to Create Recipe page 
    await page.getByRole('link', { name: 'Create Recipe'}).click();

    // close menu
    await page.getByRole('button', { name: 'Toggle menu' }).click();

    // interact with elements on the page
    await page.getByPlaceholder('Title...').fill("Test Wrap");
    await page.getByRole('combobox', { name: 'Privacy' }).selectOption('private');
    await page.getByRole('button', { name: '+ Add ingredient' }).click();
    await page.getByPlaceholder('Ingredient 1').fill("Wrap");
    await page.getByPlaceholder('Quantity').fill("1");
    await page.getByRole('combobox', { name: 'Measurement for ingredient 1' }).selectOption('g');

    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'Upload image' }).click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles(path.join(__dirname, '../Yorkshire-Pudding-Roast-Wraps.jpg'));

    // create recipe
    await page.getByRole('button', { name: 'Create recipe' }).click();
    
    // error should show
    await expect(page.getByRole('heading', {name: 'Test Wrap'})).toBeHidden;

});

test('no image errors', async ({ page }) => {

    // log in and go to create recipe page
    await login(page, 'testuser', 'testpass123')

    // go to Create Recipe page 
    await page.getByRole('link', { name: 'Create Recipe'}).click();

    // close menu
    await page.getByRole('button', { name: 'Toggle menu' }).click();

    // interact with elements on the page
    await page.getByPlaceholder('Title...').fill("Test Wrap");
    await page.getByRole('combobox', { name: 'Privacy' }).selectOption('private');
    await page.getByRole('button', { name: '+ Add ingredient' }).click();
    await page.getByPlaceholder('Ingredient 1').fill("Wrap");
    await page.getByPlaceholder('Quantity').fill("1");
    await page.getByRole('combobox', { name: 'Measurement for ingredient 1' }).selectOption('g');
    await page.getByRole('button', { name: '+ Add step' }).click();
    await page.getByPlaceholder('Step 1').fill("Wrap it up");

    // create recipe
    await page.getByRole('button', { name: 'Create recipe' }).click();
    
    // error should show
    await expect(page.getByRole('heading', {name: 'Test Wrap'})).toBeHidden;

});

// test that changing units changes the options presented to the user
test('logged in user can change unit preference', async ({ page }) => {

    // log in and go to create recipe page
    await login(page, 'testuser', 'testpass123')

    // go to Create Recipe page 
    await page.getByRole('link', { name: 'Create Recipe'}).click();

    // reset measurement preference to metric
    await page.getByRole('checkbox', { name: 'Toggle unit type'}).check();

    // close menu
    await page.getByRole('button', { name: 'Toggle menu' }).click();

    // add ingredient and display measurement options
    await page.getByRole('button', { name: '+ Add ingredient' }).click();
    // check that metric unit is displayed
    const measurement = page.getByRole('combobox', { name: 'Measurement for ingredient 1' });
    await measurement.selectOption('ml');
    await expect(measurement).toHaveValue('ml');
    // close measurement options dropdown

    // swap units to imperial
    await page.getByRole('button', { name: 'Toggle menu' }).click();
    await page.getByRole('checkbox', { name: 'Toggle unit type'}).uncheck();
    
    // check that imperial unit is displayed
    await page.getByRole('combobox', { name: 'Measurement for ingredient 1' }).selectOption('oz');

    
});
