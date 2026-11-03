import './App.css';
import Header from "./Components/Header/Header";
import DisplayRecipe from "./Pages/DisplayRecipe/DisplayRecipe";
import recipe from "./data/mock_recipe.json";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./Pages/Home/HomePage";

function App() {

  return (
      <BrowserRouter>
        <Header />
        <Routes>
          <Route path="/" element={<HomePage/>} />
          <Route path="/recipes/:recipe_id" element={<DisplayRecipe />} />
        </Routes>
      </BrowserRouter>
  );
}

export default App;