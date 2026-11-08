import RecipeCard from "../../Components/RecipeCard/RecipeCard"
import { getAllRecipes } from './HomePageService';
import './HomePage.css'
import { useEffect, useState } from "react";

function HomePage() {

    const [recipes, setRecipes] = useState([]);

    useEffect(() => {
        async function loadRecipes() {
            const data = await getAllRecipes();
            setRecipes(data)
        }

        loadRecipes()
    }, []);

    return (
        <div className='page-container'>
            <div className='banner-image-container'>
                <img className='banner-image' src='/Yorkshire-Pudding-Roast-Wraps.jpg' alt='Yorkshire Pudding Wrap'/>
                <h1 className='banner-text'>Wrap yourself in joy</h1>
            </div>
            <div className='recipe-card-carousel'>
                <ul className='recipe-card-list'>
                    {recipes.map(recipe => (
                        <li key={recipe.recipe_id} className="recipe-card-item">
                        <div className='recipe-card-container'>
                            <RecipeCard recipe={recipe}/>
                        </div>
                    </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

export default HomePage;