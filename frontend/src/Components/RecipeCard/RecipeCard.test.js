import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import RecipeCard from './RecipeCard';

describe('RecipeCard', () => {
  it.each([
    [
        {
            "recipe_id": 1,
            "created_by_account": 10,
            "recipe_title": "Wow! Really Awesome Purrito",
            "recipe_image_blob": "SeCrEtEnCoDeDwRaP",
            "is_private": false,
            "username": "aidanwilliams67",
        }
    ],
    [
        {
            "recipe_id": 2,
            "created_by_account": 10,
            "recipe_title": "Caesar and Desist!",
            "recipe_image_blob": "SeCrEtEnCoDeDwRaP",
            "is_private": false,
            "username": "aidanwilliams67",
        }
    ],
  ])('displays recipe %s', (recipe) => {
    render(<RecipeCard recipe={recipe} />);

    expect(screen.getByText(recipe["recipe_title"])).toBeInTheDocument();
    expect(screen.getByText(recipe["username"])).toBeInTheDocument();
    expect(screen.getByRole('img')).toBeInTheDocument();
  });

});