import './App.css';
import Header from "./Components/Header/Header";
import DisplayRecipe from "./Pages/DisplayRecipe/DisplayRecipe";
import recipe from "./data/mock_recipe.json";

function App() {

  return (
      <>
          <Header />
          <DisplayRecipe recipe={recipe} />
      </>
  );
}

export default App;