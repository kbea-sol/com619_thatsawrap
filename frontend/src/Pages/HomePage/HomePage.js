import RecipeCard from "../../Components/RecipeCard/RecipeCard"
import { getAllRecipes, getCurrentUser, getUsersFavouriteRecipes, getUsersRecipes } from './HomePageService';
import './HomePage.css'
import { useEffect, useState } from "react";

function HomePage() {

    const [allRecipes, setAllRecipes] = useState([]);
    const [currentUser, setCurrentUser] = useState([]);
    const [userRecipes, setUserRecipes] = useState([]);
    const [userFavouriteRecipes, setUserFavouriteRecipes] = useState([]);

    useEffect(() => {
        async function loadPageData() {
            const recipes = await getAllRecipes();
            setAllRecipes(recipes)

            const user = await getCurrentUser();
            setCurrentUser(user)
            
            const currentUserRecipes = await getUsersRecipes();
            setUserRecipes(currentUserRecipes)

            const favouriteRecipes = await getUsersFavouriteRecipes();
            setUserFavouriteRecipes(favouriteRecipes);
        }

        loadPageData()
    }, []);

    return (
        <div className='page-container'>
            <div className='banner-image-container'>
                <img className='banner-image' src='/Yorkshire-Pudding-Roast-Wraps.jpg' alt='Yorkshire Pudding Wrap'/>
                <h1 className='banner-text'>Wrap yourself in joy</h1>
            </div>
            <div className='recipe-card-carousel'>
                <div className='recipe-title-container'>
                    <h1 className='carousel-title'>All recipes</h1>
                </div>
                <ul className='recipe-card-list'>
                    {allRecipes.map(recipe => (
                        <li key={recipe["recipe_id"]} className="recipe-card-item">
                        <a className='recipe-card-container' href={`/recipes/${recipe.recipe_id}`}>
                            <RecipeCard recipe={recipe}/>
                        </a>
                    </li>
                    ))}
                </ul>
            </div>

            {currentUser ? (
                <>
                    {userRecipes.length > 0 ? (

                        <div className='recipe-card-carousel'>
                            <div className='recipe-title-container'>
                                <h1 className='carousel-title'>Your recipes</h1>
                            </div>
                            <ul className='recipe-card-list'>
                                {userRecipes.map(recipe => (
                                    <li key={recipe["recipe_id"]} className="recipe-card-item">
                                    <a className='recipe-card-container' href={`/recipes/${recipe.recipe_id}`}>
                                        <RecipeCard recipe={recipe}/>
                                    </a>
                                </li>
                                ))}
                            </ul>
                        </div>

                    ) : (
                        
                        <div className='recipe-title-container'>
                            <h1 className='carousel-title'>Your recipes</h1>
                            <h2>Add some recipes and see them here!</h2>
                        </div>

                    )}

                    {userFavouriteRecipes.length > 0 ? (

                        <div className='recipe-card-carousel'>
                            <div className='recipe-title-container'>
                                <h1 className='carousel-title'>Your FAVOURITE recipes</h1>
                            </div>
                            <ul className='recipe-card-list'>
                                {userFavouriteRecipes.map(recipe => (
                                    <li key={recipe["recipe_id"]} className="recipe-card-item">
                                    <a className='recipe-card-container' href={`/recipes/${recipe.recipe_id}`}>
                                        <RecipeCard recipe={recipe}/>
                                    </a>
                                </li>
                                ))}
                            </ul>
                        </div>

                    ) : (

                        <div className='recipe-title-container'>
                            <h1 className='carousel-title'>Your FAVOURITE recipes</h1>
                            <h2>Favourite some recipes and see them here!</h2>
                        </div>

                    )}
                </>
            ) : (
                <h2>Log in to view your recipes and your favourites!</h2>
            )}

        </div>
    );
}

export default HomePage;