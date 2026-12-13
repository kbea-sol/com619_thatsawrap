import './App.css';
import Navbar from './Components/Navbar/Navbar';
import DisplayRecipe from './Pages/DisplayRecipe/DisplayRecipe';
import CreateEditRecipe from './Pages/CreateEditRecipe/CreateEditRecipe';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './Pages/HomePage/HomePage';
import Login from './Pages/Login/Login';
import Register from './Pages/Register/Register';
import Profile from './Pages/Profile/Profile';
import GuestRoute from './Routes/GuestRoute/GuestRoute';
import UserRoute from './Routes/UserRoute/UserRoute';

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/recipes/:recipe_id" element={<DisplayRecipe />} />
          {/* Ensure only guests can access these pages */}
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>
          {/* Ensure only users can access these pages */}
          <Route element={<UserRoute />}>
            <Route path="/recipes/:recipe_id/edit" element={<CreateEditRecipe />} />
            <Route path="/create-recipe" element={<CreateEditRecipe />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
