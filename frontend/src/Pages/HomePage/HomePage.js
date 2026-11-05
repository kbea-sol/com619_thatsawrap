import RecipeCard from "../../Components/RecipeCard/RecipeCard"
import './HomePage.css'

function HomePage() {
    return (
        <div className='page-container'>
            <div className='banner-image-container'>
                <img className='banner-image' src='/Yorkshire-Pudding-Roast-Wraps.jpg' alt='Yorkshire Pudding Wrap'/>
                <h1 className='banner-text'>Wrap yourself in joy</h1>
            </div>
            <div className='recipe-card-container'>
                <RecipeCard />
            </div>
        </div>
    );
}

export default HomePage;