import './RecipeCard.css'

function RecipeCard() {
    return (
        <div className='recipe-card'>
            <div className='recipe-image-container'>
                <img className='card-image' src = "/logo192.png" alt = "image of a wrap" />
            </div>
            <div className='recipe-title-row'>
                <h1 className='recipe-title'>Wrap Recipe</h1>
            </div>
            <div className='recipe-author-row'>
                <p className='recipe-author'>Susan Helllo</p>
            </div>
        </div>
    );
}

export default RecipeCard;