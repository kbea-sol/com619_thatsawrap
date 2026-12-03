# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: testSet3.spec.js >> logged in user can change unit preference
- Location: tests/testSet3.spec.js:189:1

# Error details

```
Test timeout of 30000ms exceeded.
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - navigation [ref=e3]:
    - heading "That's a wrap!" [level=2] [ref=e5]
    - button "Toggle menu" [active] [ref=e6] [cursor=pointer]: ☰
    - list [ref=e7]:
      - listitem [ref=e8]: testuser
      - listitem [ref=e9]:
        - link "Home" [ref=e10] [cursor=pointer]:
          - /url: /
      - listitem [ref=e11]:
        - link "My Profile" [ref=e12] [cursor=pointer]:
          - /url: /profile
      - listitem [ref=e13]:
        - link "Saved Recipes" [ref=e14] [cursor=pointer]:
          - /url: /
      - listitem [ref=e15]:
        - link "Create Recipe" [ref=e16] [cursor=pointer]:
          - /url: /create-recipe
      - listitem [ref=e17]:
        - generic [ref=e18]:
          - checkbox "Toggle dark mode"
          - generic [ref=e19] [cursor=pointer]
        - generic [ref=e20]: Dark Mode
      - listitem [ref=e21]:
        - generic [ref=e22]:
          - checkbox "Toggle unit type" [checked]
          - generic [ref=e23] [cursor=pointer]
        - generic [ref=e24]: Metric
      - listitem [ref=e25]:
        - button "Log out" [ref=e26] [cursor=pointer]
  - main [ref=e27]:
    - main [ref=e28]:
      - generic [ref=e29]:
        - button "Upload image" [ref=e33] [cursor=pointer]
        - generic [ref=e34]:
          - generic [ref=e35]:
            - generic [ref=e36]: Recipe title
            - textbox "Recipe title" [ref=e37]:
              - /placeholder: Title...
          - generic [ref=e38]:
            - generic [ref=e39]: Recipe privacy
            - combobox "Privacy" [ref=e40]:
              - option "Private" [selected]
              - option "Public"
          - generic [ref=e41]:
            - heading "Ingredients" [level=2] [ref=e42]
            - generic [ref=e44]:
              - textbox "Ingredient 1" [ref=e45]
              - spinbutton "Quantity for ingredient 1" [ref=e46]
              - combobox "Measurement for ingredient 1" [ref=e47]:
                - option "Measurement"
                - option "g"
                - option "ml" [selected]
                - option "cm"
                - option
              - button "Remove ingredient 1" [ref=e48] [cursor=pointer]: ×
            - button "+ Add ingredient" [ref=e49] [cursor=pointer]
          - generic [ref=e50]:
            - heading "Method" [level=2] [ref=e51]
            - button "+ Add step" [ref=e52] [cursor=pointer]
          - button "Create recipe" [ref=e53] [cursor=pointer]
```