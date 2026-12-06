# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: testSet3.spec.js >> no ingredient errors
- Location: tests/testSet3.spec.js:97:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('link', { name: 'Create Recipe' })

```

# Page snapshot

```yaml
- generic [ref=e2]:
  - navigation [ref=e3]:
    - heading "That's a wrap!" [level=2] [ref=e5]
    - button "Toggle menu" [ref=e6] [cursor=pointer]: ☰
    - list [ref=e7]:
      - listitem [ref=e8]:
        - link "Home" [ref=e9] [cursor=pointer]:
          - /url: /
      - listitem [ref=e10]:
        - link "Login" [ref=e11] [cursor=pointer]:
          - /url: /login
      - listitem [ref=e12]:
        - link "Register" [ref=e13] [cursor=pointer]:
          - /url: /register
      - listitem [ref=e14]:
        - generic [ref=e15]:
          - checkbox "Toggle dark mode"
          - generic [ref=e16] [cursor=pointer]
        - generic [ref=e17]: Dark Mode
      - listitem [ref=e18]:
        - generic [ref=e19]:
          - checkbox "Toggle unit type" [checked]
          - generic [ref=e20] [cursor=pointer]
        - generic [ref=e21]: Metric
  - main [ref=e22]:
    - generic [ref=e23]:
      - heading "Welcome back" [level=1] [ref=e24]
      - generic [ref=e26]:
        - textbox "Username" [ref=e28]: testuser
        - textbox "Password" [ref=e30]: testpass123
        - button "Login" [ref=e31] [cursor=pointer]
      - paragraph [ref=e32]: Internal Server Error
```

# Test source

```ts
  3   | import path from 'path'
  4   | 
  5   | // prepopulating database is done through automatic fixture resetDb
  6   | 
  7   | // login as a user
  8   | // toggle navbar menu & check for login option
  9   | test('login option on navbar', async ({ page }) => {
  10  |     await page.goto('/');
  11  |     await page.getByRole('button', { name: 'Toggle menu' }).click();
  12  |     await expect(page.getByRole('link', { name: 'Login'})).toBeVisible();
  13  | });
  14  | 
  15  | // check login works
  16  | test('check user login', async ({ page }) => {
  17  |     await login(page, 'testuser', 'testpass123')
  18  | });
  19  | 
  20  | test('logged in user can create a recipe', async ({ page }) => {
  21  | 
  22  |     // log in and go to create recipe page
  23  |     await login(page, 'testuser', 'testpass123')
  24  | 
  25  |     // go to Create Recipe page 
  26  |     await page.getByRole('link', { name: 'Create Recipe'}).click();
  27  | 
  28  |     // close menu
  29  |     await page.getByRole('button', { name: 'Toggle menu' }).click();
  30  | 
  31  |     // interact with elements on the page
  32  |     await page.getByPlaceholder('Title...').fill("Test Wrap");
  33  |     await page.getByRole('combobox', { name: 'Privacy' }).selectOption('private');
  34  |     await page.getByRole('button', { name: '+ Add ingredient' }).click();
  35  |     await page.getByPlaceholder('Ingredient 1').fill("Wrap");
  36  |     await page.getByPlaceholder('Quantity').fill("1");
  37  |     await page.getByRole('combobox', { name: 'Measurement for ingredient 1' }).selectOption('g');
  38  |     await page.getByRole('button', { name: '+ Add step' }).click();
  39  |     await page.getByPlaceholder('Step 1').fill("Wrap it up")
  40  | 
  41  |     const fileChooserPromise = page.waitForEvent('filechooser');
  42  |     await page.getByRole('button', { name: 'Upload image' }).click();
  43  |     const fileChooser = await fileChooserPromise;
  44  |     await fileChooser.setFiles(path.join(__dirname, '../Yorkshire-Pudding-Roast-Wraps.jpg'));
  45  | 
  46  |     // create recipe
  47  |     await page.getByRole('button', { name: 'Create recipe' }).click();
  48  | 
  49  |     // if successful, the app should navigate the user to the display recipe page for this recipe
  50  |     
  51  |     await expect(page.getByRole('heading', {name: 'Test Wrap'})).toBeVisible();
  52  |     await expect(page.getByText('1g Wrap'));
  53  |     await expect(page.getByText('Wrap it up'))
  54  | 
  55  |     // check image is on the page and loaded
  56  |     const image = page.getByRole('img', { name: 'Test Wrap' });
  57  |     await expect(image).toBeVisible();
  58  |     await expect(image).not.toHaveJSProperty('naturalWidth', 0);
  59  | 
  60  | });
  61  | 
  62  | // the next test check that an error appears if the user doesn't enter a value for any of the ui elements
  63  | 
  64  | test('no title errors', async ({ page }) => {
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
> 103 |     await page.getByRole('link', { name: 'Create Recipe'}).click();
      |                                                            ^ Error: locator.click: Test timeout of 30000ms exceeded.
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
  165 |     await page.getByRole('link', { name: 'Create Recipe'}).click();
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
```