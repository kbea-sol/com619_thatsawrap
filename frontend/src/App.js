import './App.css';
import { BrowserRouter, Routes, Route} from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import Homebar from './HomebarComponent/Homebar'
import {useAuthContext} from './api/auth/AuthContext'
import GuestRoute from './Routes/GuestRoute/GuestRoute'
import UserRoute from './Routes/UserRoute/UserRoute'

function App() {
  //retrieve authorisation context. This is initalised on app startup.
  const {loading} = useAuthContext()

  if(loading) return <p>Loading...</p>

  return (
    <BrowserRouter>
      <div className="app">
        <header className="app-header">
          <Homebar></Homebar>
        </header>
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Home />}/>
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
