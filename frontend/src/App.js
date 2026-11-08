import './App.css';
import Header from './Components/Header/Header';
import DisplayRecipe from './Pages/DisplayRecipe/DisplayRecipe';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import GuestRoute from './Routes/GuestRoute/GuestRoute';
import HomePage from './Pages/HomePage/HomePage';
import Login from './Pages/Login/Login';
import Register from './Pages/Register/Register';

function App() {
  return (
    <BrowserRouter>
      <header>
        <Header />
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/recipes/:recipe_id" element={<DisplayRecipe />} />
          <Route element={<GuestRoute/>}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
