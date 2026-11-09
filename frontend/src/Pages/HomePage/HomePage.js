import RecipeCard from "../../Components/RecipeCard/RecipeCard"
import { getAllRecipes, getCurrentUser } from './HomePageService';
import './HomePage.css'
import { useEffect, useState } from "react";

function HomePage() {

    const [allRecipes, setAllRecipes] = useState([]);
    const [currentUser, setCurrentUser] = useState([]);

    useEffect(() => {
        async function loadPageData() {
            const recipes = await getAllRecipes();
            setAllRecipes(recipes)

            const user = await getCurrentUser();
            setCurrentUser(user)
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
                <div className='recipe-card-carousel'>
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
            ) : (
                <h2>Log in to view your recipes and your favourites!</h2>
            )}

        </div>
    );
}

export default HomePage;