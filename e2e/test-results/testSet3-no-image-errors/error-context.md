# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: testSet3.spec.js >> no image errors
- Location: tests/testSet3.spec.js:159:1

# Error details

```
Error: locator.click: Test ended.
Call log:
  - waiting for getByRole('link', { name: 'Create Recipe' })

```

# Test source

```ts
  65  | 
  66  |     // log in and go to create recipe page
  67  |     await login(page, 'testuser', 'testpass123')
  68  | 
  69  |     // go to Create Recipe page 
  70  |     await page.getByRole('link', { name: 'Create Recipe'}).click();
  71  | 
  72  |     // close menu
  73  |     await page.getByRole('button', { name: 'Toggle menu' }).click();
  74  | 
  75  |     // interact with elements on the page
  76  |     await page.getByRole('combobox', { name: 'Privacy' }).selectOption('private');
  77  |     await page.getByRole('button', { name: '+ Add ingredient' }).click();
  78  |     await page.getByPlaceholder('Ingredient 1').fill("Wrap");
  79  |     await page.getByPlaceholder('Quantity').fill("1");
  80  |     await page.getByRole('combobox', { name: 'Measurement for ingredient 1' }).selectOption('g');
  81  |     await page.getByRole('button', { name: '+ Add step' }).click();
  82  |     await page.getByPlaceholder('Step 1').fill("Wrap it up")
  83  | 
  84  |     const fileChooserPromise = page.waitForEvent('filechooser');
  85  |     await page.getByRole('button', { name: 'Upload image' }).click();
  86  |     const fileChooser = await fileChooserPromise;
  87  |     await fileChooser.setFiles(path.join(__dirname, '../Yorkshire-Pudding-Roast-Wraps.jpg'));
  88  | 
  89  |     // create recipe
  90  |     await page.getByRole('button', { name: 'Create recipe' }).click();
  91  | 
  92  |     // error should show
  93  |     await expect(page.getByRole('heading', {name: 'Test Wrap'})).toBeHidden;
  94  | 
  95  | });
  96  | 
  97  | test('no ingredient errors', async ({ page }) => {
  98  | 
  99  |     // log in and go to create recipe page
  100 |     await login(page, 'testuser', 'testpass123')
  101 | 
  102 |     // go to Create Recipe page 
  103 |     await page.getByRole('link', { name: 'Create Recipe'}).click();
  104 | 
  105 |     // close menu
  106 |     await page.getByRole('button', { name: 'Toggle menu' }).click();
  107 | 
  108 |     // interact with elements on the page
  109 |     await page.getByPlaceholder('Title...').fill("Test Wrap");
  110 |     await page.getByRole('combobox', { name: 'Privacy' }).selectOption('private');
  111 |     await page.getByRole('button', { name: '+ Add step' }).click();
  112 |     await page.getByPlaceholder('Step 1').fill("Wrap it up")
  113 | 
  114 |     const fileChooserPromise = page.waitForEvent('filechooser');
  115 |     await page.getByRole('button', { name: 'Upload image' }).click();
  116 |     const fileChooser = await fileChooserPromise;
  117 |     await fileChooser.setFiles(path.join(__dirname, '../Yorkshire-Pudding-Roast-Wraps.jpg'));
  118 | 
  119 |     // create recipe
  120 |     await page.getByRole('button', { name: 'Create recipe' }).click();
  121 |     
  122 |     // error should show
  123 |     await expect(page.getByRole('heading', {name: 'Test Wrap'})).toBeHidden;
  124 | 
  125 | });
  126 | 
  127 | test('no steps errors', async ({ page }) => {
  128 | 
  129 |     // log in and go to create recipe page
  130 |     await login(page, 'testuser', 'testpass123')
  131 | 
  132 |     // go to Create Recipe page 
  133 |     await page.getByRole('link', { name: 'Create Recipe'}).click();
  134 | 
  135 |     // close menu
  136 |     await page.getByRole('button', { name: 'Toggle menu' }).click();
  137 | 
  138 |     // interact with elements on the page
  139 |     await page.getByPlaceholder('Title...').fill("Test Wrap");
  140 |     await page.getByRole('combobox', { name: 'Privacy' }).selectOption('private');
  141 |     await page.getByRole('button', { name: '+ Add ingredient' }).click();
  142 |     await page.getByPlaceholder('Ingredient 1').fill("Wrap");
  143 |     await page.getByPlaceholder('Quantity').fill("1");
  144 |     await page.getByRole('combobox', { name: 'Measurement for ingredient 1' }).selectOption('g');
  145 | 
  146 |     const fileChooserPromise = page.waitForEvent('filechooser');
  147 |     await page.getByRole('button', { name: 'Upload image' }).click();
  148 |     const fileChooser = await fileChooserPromise;
  149 |     await fileChooser.setFiles(path.join(__dirname, '../Yorkshire-Pudding-Roast-Wraps.jpg'));
  150 | 
  151 |     // create recipe
  152 |     await page.getByRole('button', { name: 'Create recipe' }).click();
  153 |     
  154 |     // error should show
  155 |     await expect(page.getByRole('heading', {name: 'Test Wrap'})).toBeHidden;
  156 | 
  157 | });
  158 | 
  159 | test('no image errors', async ({ page }) => {
  160 | 
  161 |     // log in and go to create recipe page
  162 |     await login(page, 'testuser', 'testpass123')
  163 | 
  164 |     // go to Create Recipe page 
> 165 |     await page.getByRole('link', { name: 'Create Recipe'}).click();
      |                                                            ^ Error: locator.click: Test ended.
  166 | 
  167 |     // close menu
  168 |     await page.getByRole('button', { name: 'Toggle menu' }).click();
  169 | 
  170 |     // interact with elements on the page
  171 |     await page.getByPlaceholder('Title...').fill("Test Wrap");
  172 |     await page.getByRole('combobox', { name: 'Privacy' }).selectOption('private');
  173 |     await page.getByRole('button', { name: '+ Add ingredient' }).click();
  174 |     await page.getByPlaceholder('Ingredient 1').fill("Wrap");
  175 |     await page.getByPlaceholder('Quantity').fill("1");
  176 |     await page.getByRole('combobox', { name: 'Measurement for ingredient 1' }).selectOption('g');
  177 |     await page.getByRole('button', { name: '+ Add step' }).click();
  178 |     await page.getByPlaceholder('Step 1').fill("Wrap it up");
  179 | 
  180 |     // create recipe
  181 |     await page.getByRole('button', { name: 'Create recipe' }).click();
  182 |     
  183 |     // error should show
  184 |     await expect(page.getByRole('heading', {name: 'Test Wrap'})).toBeHidden;
  185 | 
  186 | });
  187 | 
  188 | // test that changing units changes the options presented to the user
  189 | test('logged in user can change unit preference', async ({ page }) => {
  190 | 
  191 |     // log in and go to create recipe page
  192 |     await login(page, 'testuser', 'testpass123')
  193 | 
  194 |     // go to Create Recipe page 
  195 |     await page.getByRole('link', { name: 'Create Recipe'}).click();
  196 | 
  197 |     // reset measurement preference to metric
  198 |     await page.getByRole('checkbox', { name: 'Toggle unit type'}).check();
  199 | 
  200 |     // close menu
  201 |     await page.getByRole('button', { name: 'Toggle menu' }).click();
  202 | 
  203 |     // add ingredient and display measurement options
  204 |     await page.getByRole('button', { name: '+ Add ingredient' }).click();
  205 |     // check that metric unit is displayed
  206 |     const measurement = page.getByRole('combobox', { name: 'Measurement for ingredient 1' });
  207 |     await measurement.selectOption('ml');
  208 |     await expect(measurement).toHaveValue('ml');
  209 |     // close measurement options dropdown
  210 | 
  211 |     // swap units to imperial
  212 |     await page.getByRole('button', { name: 'Toggle menu' }).click();
  213 |     await page.getByRole('checkbox', { name: 'Toggle unit type'}).uncheck();
  214 |     
  215 |     // check that imperial unit is displayed
  216 |     await page.getByRole('combobox', { name: 'Measurement for ingredient 1' }).selectOption('oz');
  217 | 
  218 |     
  219 | });
  220 | 
```