# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: testSet3.spec.js >> logged in user can create a recipe
- Location: tests/testSet3.spec.js:20:1

# Error details

```
ReferenceError: expect is not defined
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - navigation [ref=e3]:
    - heading "That's a wrap!" [level=2] [ref=e5]
    - button "Toggle menu" [ref=e6] [cursor=pointer]: ☰
    - list [ref=e7]:
      - listitem [ref=e8]: testuser
      - listitem [ref=e9]:
        - link "Home" [ref=e10] [cursor=pointer]:
          - /url: /
      - listitem [ref=e11]:
        - link "My Profile" [ref=e12] [cursor=pointer]:
          - /url: /profile
      - listitem [ref=e13]:
        - link "Create Recipe" [ref=e14] [cursor=pointer]:
          - /url: /create-recipe
      - listitem [ref=e15]:
        - generic [ref=e16]:
          - checkbox "Toggle dark mode"
          - generic [ref=e17] [cursor=pointer]
        - generic [ref=e18]: Dark Mode
      - listitem [ref=e19]:
        - generic [ref=e20]:
          - checkbox "Toggle unit type" [checked]
          - generic [ref=e21] [cursor=pointer]
        - generic [ref=e22]: Metric
      - listitem [ref=e23]:
        - button "Log out" [ref=e24] [cursor=pointer]
  - main [ref=e25]:
    - generic [ref=e26]:
      - generic [ref=e27]:
        - img "Yorkshire Pudding Wrap" [ref=e28]
        - heading "Wrap yourself in joy" [level=1] [ref=e29]
      - generic [ref=e30]:
        - heading "All recipes" [level=1] [ref=e32]
        - list [ref=e33]:
          - listitem [ref=e34]:
            - link [ref=e35] [cursor=pointer]:
              - /url: /recipes/1
              - generic [ref=e36]:
                - img "wrap" [ref=e38]
                - heading "Public Test Wrap" [level=1] [ref=e40]
                - paragraph [ref=e42]: otheruser
      - generic [ref=e43]:
        - heading "Your recipes" [level=1] [ref=e44]
        - heading "Add some recipes and see them here!" [level=2] [ref=e45]
      - generic [ref=e46]:
        - heading "Your FAVOURITE recipes" [level=1] [ref=e47]
        - heading "Favourite some recipes and see them here!" [level=2] [ref=e48]
```

# Test source

```ts
  1 | export async function login(page, username, password) {
  2 |     await page.goto('/');
  3 |     await page.getByRole('button', { name: 'Toggle menu' }).click();
  4 |     await page.getByRole('link', { name: 'Login' }).click();
  5 |     await page.getByPlaceholder('Username').fill(username);
  6 |     await page.getByPlaceholder('Password').fill(password);
  7 |     await page.getByRole('button', { name: 'Login' }).click();
> 8 |     await expect(page.getByRole('heading', { name: 'Welcome back' })).not.toBeVisible();
    |     ^ ReferenceError: expect is not defined
  9 | }
```