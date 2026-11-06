import './App.css';
import { BrowserRouter, Routes, Route} from 'react-router-dom'
import DisplayRecipe from './Pages/DisplayRecipe/DisplayRecipe';
import HomePage from './Pages/Home/HomePage';
import Login from './pages/Login'
import Register from './pages/Register'
import Homebar from './HomebarComponent/Homebar'
import {useAuthContext} from './api/auth/AuthContext'

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <header className="app-header">
          <Homebar></Homebar>
        </header>
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Homepage />}/>
            <Route path="/recipes/:recipe_id" element={<DisplayRecipe />} />
            {/* Ensure only guests can access these pages */}
            <Route element={<GuestRoute/>}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>
            {/* Ensure only users can access these pages */}
            <Route element={<UserRoute/>}>
              <Route path="/profile" element={<Profile />} />
            </Route>
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
