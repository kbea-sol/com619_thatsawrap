import RecipeCard from "../../Components/RecipeCard/RecipeCard"
import './HomePage.css'

function HomePage() {
    return (
        <div className='page-container'>
            <div className='banner-image-container'>
                <img className='banner-image' src='/Yorkshire-Pudding-Roast-Wraps.jpg' alt='Yorkshire Pudding Wrap'/>
                <h1 className='banner-text'>Wrap yourself in joy</h1>
            </div>
            <div className='recipe-card-carousel'>
                <ul className='recipe-card-list'>
                    <li data-accName="Recipe-1" className="recipe-card-item">
                        <div className='recipe-card-container'>
                            <RecipeCard />
                        </div>
                    </li>
                    <li data-accName="Recipe-2" className="recipe-card-item">
                        <div className='recipe-card-container'>
                            <RecipeCard />
                        </div>
                    </li>
                    <li data-accName="Recipe-3" className="recipe-card-item">
                        <div className='recipe-card-container'>
                            <RecipeCard />
                        </div>
                    </li>
                    <li data-accName="Recipe-4" className="recipe-card-item">
                        <div className='recipe-card-container'>
                            <RecipeCard />
                        </div>
                    </li>
                    
                    <li data-accName="Recipe-5" className="recipe-card-item">
                        <div className='recipe-card-container'>
                            <RecipeCard />
                        </div>
                    </li>
                    
                    <li data-accName="Recipe-6" className="recipe-card-item">
                        <div className='recipe-card-container'>
                            <RecipeCard />
                        </div>
                    </li>
                    
                    <li data-accName="Recipe-7" className="recipe-card-item">
                        <div className='recipe-card-container'>
                            <RecipeCard />
                        </div>
                    </li>
                    
                    <li data-accName="Recipe-8" className="recipe-card-item">
                        <div className='recipe-card-container'>
                            <RecipeCard />
                        </div>
                    </li>
                    
                    <li data-accName="Recipe-9" className="recipe-card-item">          
                        <div className='recipe-card-container'>
                            <RecipeCard />
                        </div>
                    </li>
                </ul>
            </div>
        </div>
    );
}

export default HomePage;