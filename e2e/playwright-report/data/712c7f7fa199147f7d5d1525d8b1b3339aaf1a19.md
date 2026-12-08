# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: testSet3.spec.js >> logged in user can change unit preference
- Location: tests/active_tests/testSet3.spec.js:195:1

# Error details

```
Error: expect(locator).toBeAttached() failed

Locator: getByRole('combobox', { name: 'Measurement for ingredient 1' }).getByRole('option', { name: 'oz' })
Expected: attached
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeAttached" getByRole('combobox', { name: 'Measurement for ingredient 1' }).getByRole('option', { name: 'oz' }) with timeout 5000ms
  - waiting for getByRole('combobox', { name: 'Measurement for ingredient 1' }).getByRole('option', { name: 'oz' })

```

```yaml
- navigation:
  - heading "That's a wrap!" [level=2]
  - button "Toggle menu": ☰
  - list:
    - listitem: testuser
    - listitem:
      - link "Home":
        - /url: /
    - listitem:
      - link "My Profile":
        - /url: /profile
    - listitem:
      - link "Create Recipe":
        - /url: /create-recipe
    - listitem:
      - checkbox "Toggle dark mode"
      - text: Dark Mode
    - listitem:
      - checkbox "Toggle unit type"
      - text: Metric
    - listitem:
      - button "Log out"
- main:
  - main:
    - button "Upload image"
    - text: Recipe title
    - textbox "Recipe title":
      - /placeholder: Title...
    - text: Recipe privacy
    - combobox "Privacy":
      - option "Private" [selected]
      - option "Public"
    - heading "Ingredients" [level=2]
    - textbox "Ingredient 1"
    - spinbutton "Quantity for ingredient 1"
    - combobox "Measurement for ingredient 1":
      - option "Measurement"
      - option "g"
      - option "ml" [selected]
      - option "cm"
      - option
    - button "Remove ingredient 1": ×
    - button "+ Add ingredient"
    - heading "Method" [level=2]
    - button "+ Add step"
    - button "Create recipe"
```

# Test source

```ts
  128 |     // error should show
  129 |     await expect(page.getByRole('heading', {name: 'Test Wrap'})).toBeHidden;
  130 | 
  131 | });
  132 | 
  133 | test('no steps errors', async ({ page }) => {
  134 | 
  135 |     // log in and go to create recipe page
  136 |     await login(page, 'testuser', 'testpass123')
  137 | 
  138 |     // go to Create Recipe page 
  139 |     await page.getByRole('link', { name: 'Create Recipe'}).click();
  140 | 
  141 |     // close menu
  142 |     await page.getByRole('button', { name: 'Toggle menu' }).click();
  143 | 
  144 |     // interact with elements on the page
  145 |     await page.getByPlaceholder('Title...').fill("Test Wrap");
  146 |     await page.getByRole('combobox', { name: 'Privacy' }).selectOption('private');
  147 |     await page.getByRole('button', { name: '+ Add ingredient' }).click();
  148 |     await page.getByPlaceholder('Ingredient 1').fill("Wrap");
  149 |     await page.getByPlaceholder('Quantity').fill("1");
  150 |     await page.getByRole('combobox', { name: 'Measurement for ingredient 1' }).selectOption('g');
  151 | 
  152 |     const fileChooserPromise = page.waitForEvent('filechooser');
  153 |     await page.getByRole('button', { name: 'Upload image' }).click();
  154 |     const fileChooser = await fileChooserPromise;
  155 |     await fileChooser.setFiles(path.join(__dirname, '../../Yorkshire-Pudding-Roast-Wraps.jpg'));
  156 | 
  157 |     // create recipe
  158 |     await page.getByRole('button', { name: 'Create recipe' }).click();
  159 |     
  160 |     // error should show
  161 |     await expect(page.getByRole('heading', {name: 'Test Wrap'})).toBeHidden;
  162 | 
  163 | });
  164 | 
  165 | test('no image errors', async ({ page }) => {
  166 | 
  167 |     // log in and go to create recipe page
  168 |     await login(page, 'testuser', 'testpass123')
  169 | 
  170 |     // go to Create Recipe page 
  171 |     await page.getByRole('link', { name: 'Create Recipe'}).click();
  172 | 
  173 |     // close menu
  174 |     await page.getByRole('button', { name: 'Toggle menu' }).click();
  175 | 
  176 |     // interact with elements on the page
  177 |     await page.getByPlaceholder('Title...').fill("Test Wrap");
  178 |     await page.getByRole('combobox', { name: 'Privacy' }).selectOption('private');
  179 |     await page.getByRole('button', { name: '+ Add ingredient' }).click();
  180 |     await page.getByPlaceholder('Ingredient 1').fill("Wrap");
  181 |     await page.getByPlaceholder('Quantity').fill("1");
  182 |     await page.getByRole('combobox', { name: 'Measurement for ingredient 1' }).selectOption('g');
  183 |     await page.getByRole('button', { name: '+ Add step' }).click();
  184 |     await page.getByPlaceholder('Step 1').fill("Wrap it up");
  185 | 
  186 |     // create recipe
  187 |     await page.getByRole('button', { name: 'Create recipe' }).click();
  188 |     
  189 |     // error should show
  190 |     await expect(page.getByRole('heading', {name: 'Test Wrap'})).toBeHidden;
  191 | 
  192 | });
  193 | 
  194 | // test that changing units changes the options presented to the user
  195 | test('logged in user can change unit preference', async ({ page }) => {
  196 | 
  197 |     // log in and go to create recipe page
  198 |     await login(page, 'testuser', 'testpass123')
  199 | 
  200 |     // go to Create Recipe page 
  201 |     await page.getByRole('link', { name: 'Create Recipe'}).click();
  202 | 
  203 |     // reset measurement preference to metric
  204 |     await page.getByRole('checkbox', { name: 'Toggle unit type'}).check();
  205 | 
  206 |     // close menu
  207 |     await page.getByRole('button', { name: 'Toggle menu' }).click();
  208 | 
  209 |     // add ingredient and display measurement options
  210 |     await page.getByRole('button', { name: '+ Add ingredient' }).click();
  211 |     // check that metric unit is displayed
  212 |     let measurement = page.getByRole('combobox', { name: 'Measurement for ingredient 1' });
  213 |     await measurement.selectOption('ml');
  214 |     await expect(measurement).toHaveValue('ml');
  215 |     // close measurement options dropdown
  216 | 
  217 |     // swap units to imperial
  218 |     await page.getByRole('button', { name: 'Toggle menu' }).click();
  219 | 
  220 |     // handle playwright not seeing invisible checkbox. Override check
  221 |     const toggleUnits = page.getByRole('checkbox', { name: 'Toggle unit type'});
  222 |     await page.locator('label.switch').filter({ has: toggleUnits }).click();
  223 |     // check units have changed
  224 |     await expect(toggleUnits).not.toBeChecked();
  225 | 
  226 |     // check that imperial units is displayed
  227 |     measurement = page.getByRole('combobox', { name: 'Measurement for ingredient 1' });
> 228 |     await expect(measurement.getByRole('option', { name: 'oz' })).toBeAttached();
      |                                                                   ^ Error: expect(locator).toBeAttached() failed
  229 |     
  230 | });
  231 | 
  232 | test('user recipe appears on home page', async ({ page }) => {
  233 |     // log in and go to create recipe page
  234 |     await login(page, 'testuser', 'testpass123')
  235 | 
  236 |     // go to Create Recipe page 
  237 |     await page.getByRole('link', { name: 'Create Recipe'}).click();
  238 | 
  239 |     // close menu
  240 |     await page.getByRole('button', { name: 'Toggle menu' }).click();
  241 | 
  242 |     // create recipe
  243 |     await page.getByPlaceholder('Title...').fill("Test Wrap");
  244 |     await page.getByRole('combobox', { name: 'Privacy' }).selectOption('private');
  245 |     await page.getByRole('button', { name: '+ Add ingredient' }).click();
  246 |     await page.getByPlaceholder('Ingredient 1').fill("Wrap");
  247 |     await page.getByPlaceholder('Quantity').fill("1");
  248 |     await page.getByRole('combobox', { name: 'Measurement for ingredient 1' }).selectOption('g');
  249 |     await page.getByRole('button', { name: '+ Add step' }).click();
  250 |     await page.getByPlaceholder('Step 1').fill("Wrap it up")
  251 | 
  252 |     const fileChooserPromise = page.waitForEvent('filechooser');
  253 |     await page.getByRole('button', { name: 'Upload image' }).click();
  254 |     const fileChooser = await fileChooserPromise;
  255 |     await fileChooser.setFiles(path.join(__dirname, '../../Yorkshire-Pudding-Roast-Wraps.jpg'));
  256 | 
  257 |     // create recipe
  258 |     await page.getByRole('button', { name: 'Create recipe' }).click();
  259 | 
  260 |     // return to home page
  261 |     await page.getByRole('button', { name: 'Toggle menu' }).click();
  262 |     await page.getByRole('link', { name: 'Home' }).click();
  263 |     await page.getByRole('button', { name: 'Toggle menu' }).click();
  264 | 
  265 |     // check that new recipe is listed under Your recipes
  266 |     const your_recipes_carousel = page.locator('.recipe-card-carousel').filter({
  267 |         has: page.getByRole('heading', { name: 'Your recipes' })
  268 |     });
  269 | 
  270 |     await expect(your_recipes_carousel.getByText('Test Wrap')).toBeVisible();
  271 | });
  272 | 
  273 | test('user can edit recipe from home page', async ({ page }) => {
  274 |     // log in and go to create recipe page
  275 |     await login(page, 'testuser', 'testpass123')
  276 | 
  277 |     // go to Create Recipe page 
  278 |     await page.getByRole('link', { name: 'Create Recipe'}).click();
  279 | 
  280 |     // close menu
  281 |     await page.getByRole('button', { name: 'Toggle menu' }).click();
  282 | 
  283 |     // create recipe
  284 |     await page.getByPlaceholder('Title...').fill("Test Wrap");
  285 |     await page.getByRole('combobox', { name: 'Privacy' }).selectOption('private');
  286 |     await page.getByRole('button', { name: '+ Add ingredient' }).click();
  287 |     await page.getByPlaceholder('Ingredient 1').fill("Wrap");
  288 |     await page.getByPlaceholder('Quantity').fill("1");
  289 |     await page.getByRole('combobox', { name: 'Measurement for ingredient 1' }).selectOption('g');
  290 |     await page.getByRole('button', { name: '+ Add step' }).click();
  291 |     await page.getByPlaceholder('Step 1').fill("Wrap it up")
  292 | 
  293 |     const fileChooserPromise = page.waitForEvent('filechooser');
  294 |     await page.getByRole('button', { name: 'Upload image' }).click();
  295 |     const fileChooser = await fileChooserPromise;
  296 |     await fileChooser.setFiles(path.join(__dirname, '../../Yorkshire-Pudding-Roast-Wraps.jpg'));
  297 | 
  298 |     // create recipe
  299 |     await page.getByRole('button', { name: 'Create recipe' }).click();
  300 | 
  301 |     // return to home page
  302 |     await page.getByRole('button', { name: 'Toggle menu' }).click();
  303 |     await page.getByRole('link', { name: 'Home' }).click();
  304 |     await page.getByRole('button', { name: 'Toggle menu' }).click();
  305 | 
  306 |     // wait for page to load
  307 |     await expect(page.getByText('Wrap yourself in joy')).toBeVisible();
  308 | 
  309 |     // click recipe link
  310 |     const your_recipes_carousel = page.locator('.recipe-card-carousel').filter({
  311 |         has: page.getByRole('heading', { name: 'Your recipes' })
  312 |     });
  313 | 
  314 |     await your_recipes_carousel.getByRole('link', { name: 'Test Wrap' }).click();
  315 | 
  316 |     // select edit button
  317 |     await page.getByRole('button', { name: 'Edit' }).click();
  318 | 
  319 |     // check on recipe page
  320 |     await expect(page).toHaveURL('/recipes/3/edit');
  321 | 
  322 |     // wait for recipe to load
  323 |     const recipe_title = page.getByPlaceholder('Title...');
  324 |     await expect(recipe_title).toHaveValue('Test Wrap');
  325 | 
  326 |     // change the recipe title
  327 |     await page.getByPlaceholder('Title...').fill("Test Wrap Edited");
  328 | 
```