import './RecipeCard.css'

function RecipeCard({recipe}) {

    return (
        <div className='recipe-card'>
            <div className='recipe-image-container'>
                <img className='card-image' src = {`data:image/jpeg;base64,${recipe["recipe_image_blob"]}`} alt = "image of a wrap" />
            </div>
            <div className='recipe-title-row'>
                <h1 className='recipe-title'>{recipe["recipe_title"]}</h1>
            </div>
            <div className='recipe-author-row'>
                <p className='recipe-author'>{recipe["username"]}</p>
            </div>
        </div>
    );
}

export default RecipeCard;