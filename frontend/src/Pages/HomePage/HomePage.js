import RecipeCard from '../../Components/RecipeCard/RecipeCard';
import { getAllRecipes, getUsersFavouriteRecipes, getUsersRecipes } from './HomePageService';
import { useAuthContext } from '../../api/auth/AuthContext';
import './HomePage.css';
import { useEffect, useRef, useState } from 'react';

function isChromeOrEdge() {
  const { userAgent, brave } = window.navigator;
  const isEdge = /\bEdg(?:A|iOS)?\//i.test(userAgent);
  const isChrome =
    /\b(?:Chrome|CriOS)\//i.test(userAgent) &&
    !/\b(?:OPR|SamsungBrowser|Vivaldi|YaBrowser)\//i.test(userAgent);

  return !brave && (isEdge || isChrome);
}

function BrowserCompatibilityDialog({ onContinue }) {
  const continueButtonRef = useRef(null);

  useEffect(() => {
    continueButtonRef.current?.focus();
  }, []);

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      onContinue();
    } else if (event.key === 'Tab') {
      event.preventDefault();
      continueButtonRef.current?.focus();
    }
  }

  return (
    <div className="browser-warning-backdrop">
      <section
        className="browser-warning-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="browser-warning-title"
        aria-describedby="browser-warning-message"
        onKeyDown={handleKeyDown}
        tabIndex="-1"
      >
        <h2 id="browser-warning-title">Browser compatibility notice</h2>
        <p id="browser-warning-message">
          This website isn't fully optimized for your current browser. For the best experience,
          please use Google Chrome or Microsoft Edge.
          (Daniel please use Chrome or Edge :D)
        </p>
        <button ref={continueButtonRef} type="button" onClick={onContinue}>
          Continue anyway
        </button>
      </section>
    </div>
  );
}

function HomePage() {
  const { user: currentUser } = useAuthContext();
  const [allRecipes, setAllRecipes] = useState([]);
  const [userRecipes, setUserRecipes] = useState([]);
  const [userFavouriteRecipes, setUserFavouriteRecipes] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [showBrowserWarning, setShowBrowserWarning] = useState(false);

  useEffect(() => {
    setShowBrowserWarning(!isChromeOrEdge());
  }, []);

  useEffect(() => {
    let isCurrent = true;

    async function loadPageData() {
      setLoading(true);
      setError(null);

      if (!currentUser) {
        setUserRecipes([]);
        setUserFavouriteRecipes([]);
      }

      try {
        const recipes = await getAllRecipes();
        if (!isCurrent) return;
        setAllRecipes(recipes);

        if (!currentUser) return;

        const [currentUserRecipes, favouriteRecipes] = await Promise.all([
          getUsersRecipes(),
          getUsersFavouriteRecipes(),
        ]);
        if (!isCurrent) return;
        setUserRecipes(currentUserRecipes);
        setUserFavouriteRecipes(favouriteRecipes);
      } catch (err) {
        if (!isCurrent) return;
        console.error('Failed to load homepage:', err);
        setError(err.message || 'An unexpected error occurred while loading the homepage.');
      } finally {
        if (isCurrent) {
          setLoading(false);
        }
      }
    }

    loadPageData();

    return () => {
      isCurrent = false;
    };
  }, [currentUser, retryCount]);

  const browserWarning = showBrowserWarning ? (
    <BrowserCompatibilityDialog onContinue={() => setShowBrowserWarning(false)} />
  ) : null;

  if (loading) {
    return (
      <>
        {browserWarning}
        <p>Loading Homepage...</p>
      </>
    );
  }

  if (error) {
    return (
      <>
        {browserWarning}
        <div className="auth-error" role="alert">
          <p>{error}</p>
          <button onClick={() => setRetryCount((count) => count + 1)}>Try again</button>
        </div>
      </>
    );
  }

  return (
    <>
      {browserWarning}
      <div className="page-container">
        <div className="banner-image-container">
          <img
            className="banner-image"
            src="/Yorkshire-Pudding-Roast-Wraps.jpg"
            alt="Yorkshire Pudding Wrap"
          />
          <h1 className="banner-text">Wrap yourself in joy</h1>
        </div>
        <div className="recipe-card-carousel">
          <div className="recipe-title-container">
            <h1 className="carousel-title">All recipes</h1>
          </div>
          <ul className="recipe-card-list">
            {allRecipes.map((recipe) => (
              <li key={recipe['recipe_id']} className="recipe-card-item">
                <a className="recipe-card-container" href={`/recipes/${recipe.recipe_id}`}>
                  <RecipeCard recipe={recipe} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {currentUser ? (
          <>
            {userRecipes.length > 0 ? (
              <div className="recipe-card-carousel">
                <div className="recipe-title-container">
                  <h1 className="carousel-title">Your recipes</h1>
                </div>
                <ul className="recipe-card-list">
                  {userRecipes.map((recipe) => (
                    <li key={recipe['recipe_id']} className="recipe-card-item">
                      <a className="recipe-card-container" href={`/recipes/${recipe.recipe_id}`}>
                        <RecipeCard recipe={recipe} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="recipe-title-container">
                <h1 className="carousel-title">Your recipes</h1>
                <h2>Add some recipes and see them here!</h2>
              </div>
            )}

            {userFavouriteRecipes.length > 0 ? (
              <div className="recipe-card-carousel">
                <div className="recipe-title-container">
                  <h1 className="carousel-title">Your FAVOURITE recipes</h1>
                </div>
                <ul className="recipe-card-list">
                  {userFavouriteRecipes.map((recipe) => (
                    <li key={recipe['recipe_id']} className="recipe-card-item">
                      <a className="recipe-card-container" href={`/recipes/${recipe.recipe_id}`}>
                        <RecipeCard recipe={recipe} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="recipe-title-container">
                <h1 className="carousel-title">Your FAVOURITE recipes</h1>
                <h2>Favourite some recipes and see them here!</h2>
              </div>
            )}
          </>
        ) : (
          <h2>Log in to view your recipes and your favourites!</h2>
        )}
      </div>
    </>
  );
}

export default HomePage;
