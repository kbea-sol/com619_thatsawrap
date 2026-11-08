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