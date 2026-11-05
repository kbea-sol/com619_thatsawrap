import './App.css';
import Navbar from './Components/Navbar/Navbar';
import DisplayRecipe from "./Pages/DisplayRecipe/DisplayRecipe";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./Pages/Home/HomePage";
import Login from './Pages/Login/Login';
import Register from './Pages/Register/Register';

function App() {

  return (
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage/>} />
          <Route path="/recipes/:recipe_id" element={<DisplayRecipe />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </BrowserRouter>
  );
}

export default App;