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
    await fileChooser.setFiles(path.join(__dirname, '../../Yorkshire-Pudding-Roast-Wraps.jpg'));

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

    // check all editing buttons are present
    await expect(page.getByRole('button', { name: 'Edit' }))
    await expect(page.getByRole('button', { name: 'Delete' }))
    await expect(page.getByRole('button', { name: 'Like' }))
    await expect(page.getByRole('button', { name: 'Favourite' }))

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
    await fileChooser.setFiles(path.join(__dirname, '../../Yorkshire-Pudding-Roast-Wraps.jpg'));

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
    await fileChooser.setFiles(path.join(__dirname, '../../Yorkshire-Pudding-Roast-Wraps.jpg'));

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
    await fileChooser.setFiles(path.join(__dirname, '../../Yorkshire-Pudding-Roast-Wraps.jpg'));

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
    let measurement = page.getByRole('combobox', { name: 'Measurement for ingredient 1' });
    await measurement.selectOption('ml');
    await expect(measurement).toHaveValue('ml');
    // close measurement options dropdown

    // swap units to imperial
    await page.getByRole('button', { name: 'Toggle menu' }).click();

    // handle playwright not seeing invisible checkbox. Override check
    const toggleUnits = page.getByRole('checkbox', { name: 'Toggle unit type'});
    await page.locator('label.switch').filter({ has: toggleUnits }).click();
    // check units have changed
    await expect(toggleUnits).not.toBeChecked();

    // The imperial unit paired with ml (volume) is fl oz.
    measurement = page.getByRole('combobox', { name: 'Measurement for ingredient 1' });
    await expect(measurement.getByRole('option', { name: 'fl oz' })).toBeAttached();
    
});

test('user recipe appears on home page', async ({ page }) => {
    // log in and go to create recipe page
    await login(page, 'testuser', 'testpass123')

    // go to Create Recipe page 
    await page.getByRole('link', { name: 'Create Recipe'}).click();

    // close menu
    await page.getByRole('button', { name: 'Toggle menu' }).click();

    // create recipe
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
    await fileChooser.setFiles(path.join(__dirname, '../../Yorkshire-Pudding-Roast-Wraps.jpg'));

    // create recipe
    await page.getByRole('button', { name: 'Create recipe' }).click();

    // return to home page
    await page.getByRole('button', { name: 'Toggle menu' }).click();
    await page.getByRole('link', { name: 'Home' }).click();
    await page.getByRole('button', { name: 'Toggle menu' }).click();

    // check that new recipe is listed under Your recipes
    const your_recipes_carousel = page.locator('.recipe-card-carousel').filter({
        has: page.getByRole('heading', { name: 'Your recipes' })
    });

    await expect(your_recipes_carousel.getByText('Test Wrap')).toBeVisible();
});

test('user can edit recipe from home page', async ({ page }) => {
    // log in and go to create recipe page
    await login(page, 'testuser', 'testpass123')

    // go to Create Recipe page 
    await page.getByRole('link', { name: 'Create Recipe'}).click();

    // close menu
    await page.getByRole('button', { name: 'Toggle menu' }).click();

    // create recipe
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
    await fileChooser.setFiles(path.join(__dirname, '../../Yorkshire-Pudding-Roast-Wraps.jpg'));

    // create recipe
    await page.getByRole('button', { name: 'Create recipe' }).click();

    // return to home page
    await page.getByRole('button', { name: 'Toggle menu' }).click();
    await page.getByRole('link', { name: 'Home' }).click();
    await page.getByRole('button', { name: 'Toggle menu' }).click();

    // wait for page to load
    await expect(page.getByText('Wrap yourself in joy')).toBeVisible();

    // click recipe link
    const your_recipes_carousel = page.locator('.recipe-card-carousel').filter({
        has: page.getByRole('heading', { name: 'Your recipes' })
    });

    await your_recipes_carousel.getByRole('link', { name: 'Test Wrap' }).click();

    // select edit button
    await page.getByRole('button', { name: 'Edit' }).click();

    // check on recipe page
    await expect(page).toHaveURL('/recipes/3/edit');

    // wait for recipe to load
    const recipe_title = page.getByPlaceholder('Title...');
    await expect(recipe_title).toHaveValue('Test Wrap');

    // change the recipe title
    await page.getByPlaceholder('Title...').fill("Test Wrap Edited");

    // change an ingredient name
    await page.getByPlaceholder('Ingredient 1').fill("New Wrap");

    // change an ingredient measure
    await page.getByPlaceholder('Quantity').fill("3");

    // change an ingredient unit
    await page.getByRole('combobox', { name: 'Measurement for ingredient 1' }).selectOption('ml');

    // add an ingredient
    await page.getByRole('button', { name: '+ Add ingredient' }).click();
    await page.getByPlaceholder('Ingredient 2').fill("Potatoes");
    await page.getByLabel('Quantity for ingredient 2').fill("6");
    await page.getByRole('combobox', { name: 'Measurement for ingredient 2' }).selectOption('cm');

    // change a step
    await page.getByPlaceholder('Step 1').fill("Cook potatoes");

    // add a step
    await page.getByRole('button', { name: '+ Add step' }).click();
    await page.getByPlaceholder('Step 2').fill("Wrap potatoes");

    // change the image
    const fileChooserPromise2 = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'Change image' }).click();
    const fileChooser2 = await fileChooserPromise2;
    await fileChooser2.setFiles(path.join(__dirname, '../../Yorkshire-Pudding-Roast-Wraps_copy.jpg'));

    // save the edited recipe
    await page.getByRole('button', { name: 'Edit recipe' }).click();

    // Verify the edited recipe title, both ingredient rows, and both method steps.
    await expect(page).toHaveURL('/recipes/3');
    await expect(page.getByRole('heading', { name: 'Test Wrap Edited' })).toBeVisible();

    const ingredients = page.locator('.Ingredients');
    await expect(ingredients.locator('li')).toHaveCount(2);
    await expect(ingredients.getByText('3ml New Wrap')).toBeVisible();
    await expect(ingredients.getByText('6cm Potatoes')).toBeVisible();

    const method = page.locator('.Method');
    await expect(method.locator('li')).toHaveCount(2);
    await expect(method.getByText('Cook potatoes')).toBeVisible();
    await expect(method.getByText('Wrap potatoes')).toBeVisible();

    // The recipe image should still render after being replaced and saved.
    const editedImage = page.getByRole('img', { name: 'Test Wrap Edited' });
    await expect(editedImage).toBeVisible();
    await expect(editedImage).not.toHaveJSProperty('naturalWidth', 0);

    // Return home and verify the user's recipe card reflects the saved title.
    await page.getByRole('button', { name: 'Toggle menu' }).click();
    await page.getByRole('link', { name: 'Home' }).click();
    await page.getByRole('button', { name: 'Toggle menu' }).click();
    await expect(page.getByText('Wrap yourself in joy')).toBeVisible();

    const updatedRecipeCard = your_recipes_carousel.getByRole('link', {
        name: 'Test Wrap Edited'
    });
    await expect(updatedRecipeCard).toBeVisible();
    await expect(updatedRecipeCard).toHaveAttribute('href', '/recipes/3');
    await expect(updatedRecipeCard.locator('.recipe-author')).toHaveText('testuser');
    await expect(
        your_recipes_carousel.getByRole('link', { name: 'Test Wrap', exact: true })
    ).toHaveCount(0);

    // Open the edited recipe from the carousel and delete it.
    await updatedRecipeCard.click();
    await expect(page).toHaveURL('/recipes/3');
    await expect(page.getByRole('heading', { name: 'Test Wrap Edited' })).toBeVisible();

    const deleteResponsePromise = page.waitForResponse(response =>
        new URL(response.url()).pathname === '/api/recipes/3' &&
        response.request().method() === 'DELETE'
    );
    await page.getByRole('button', { name: 'Delete' }).click();

    // Deleting should navigate home and complete successfully.
    await expect(page).toHaveURL('/');
    expect((await deleteResponsePromise).status()).toBe(200);

    // Reload after deletion completes so the carousel reflects the persisted state.
    await expect(page.getByText('Wrap yourself in joy')).toBeVisible();
    await expect(
        your_recipes_carousel.getByRole('link', { name: 'Test Wrap Edited', exact: true })
    ).toHaveCount(0);

    // A direct request for the deleted recipe should return 404 and show the not-found error.
    const missingRecipeResponsePromise = page.waitForResponse(response =>
        new URL(response.url()).pathname === '/api/recipes/3' &&
        response.request().method() === 'GET'
    );
    await page.goto('/recipes/3');
    expect((await missingRecipeResponsePromise).status()).toBe(404);
    await expect(page.getByText('Recipe Not Found')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Test Wrap Edited' })).toHaveCount(0);

});
