import { callApi } from '../../api/api';

export async function getAllRecipes() {
  const data = await callApi(`/api/recipes`, 
    {
        method: 'GET',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        }
    });

  return data;
}

export async function getCurrentUser() {

  try{
    const data = await callApi(`/api/users/me`,
      {
        method: 'GET',
          headers: {
              'Content-Type': 'application/x-www-form-urlencoded'
          }
      }
    );

    return data;

  } catch {

    return null

  }
}

export async function getUsersRecipes() {
  const data = await callApi(`api/user/recipes`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    }
  );

  console.log("USER RECIPES:", data);
  return data;
}

export async function getUsersFavouriteRecipes() {
  const data = await callApi(`api/user/favourite/recipes`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    }
  );

  console.log("USER FAVOURITE RECIPES:", data);
  return data;
}