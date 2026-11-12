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

export async function getUsersRecipes() {

  try{
    const data = await callApi(`api/user/recipes`,
      {
        method: 'GET',
          headers: {
              'Content-Type': 'application/x-www-form-urlencoded'
          }
      }
    );

    console.log("USER RECIPES:", data)

    return data

  } catch (error) {

    return null

  }
}

export async function getUsersFavouriteRecipes() {
  try{
    const data = await callApi(`api/user/favourite/recipes`,
      {
        method: 'GET',
          headers: {
              'Content-Type': 'application/x-www-form-urlencoded'
          }
      }
    );

    console.log("USER FAVOURITE RECIPES:", data)

    return data

  } catch (error) {

    return null

  }
}


  // TODO fix css of carousel headings
  // TODO make method to fetch user's favourite recipes