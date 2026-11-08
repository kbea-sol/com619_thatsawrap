import './RecipeCard.css'

function RecipeCard({recipe}) {

    return (
        <div className='recipe-card'>
            <div className='recipe-image-container'>
                <img className='card-image' src = {`data:image/jpeg;base64,${recipe.image_blob}`} alt = "image of a wrap" />
            </div>
            <div className='recipe-title-row'>
                <h1 className='recipe-title'>{recipe.title}</h1>
            </div>
            <div className='recipe-author-row'>
                <p className='recipe-author'>{recipe.created_by_account}</p>
            </div>
        </div>
    );
}

export default RecipeCard;