import { callApi } from '../../api/api';

export async function getAllRecipes() {
  const data = await callApi(`/api/recipes`, 
    {
        method: 'GET',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        }
    });

  //console.log('Recipe data:', data);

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

  } catch (error) {

    return null

  }
}


  // TODO make method to fetch user's recipes
  // TODO make method to fetch user's favourite recipes