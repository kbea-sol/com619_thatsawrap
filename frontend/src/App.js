import './App.css';
import { BrowserRouter, Routes, Route} from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import Homebar from './HomebarComponent/Homebar'
import {useAuthContext} from './api/auth/AuthContext'
import GuestRoute from './GuestRoute/GuestRoute'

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
            {/* Ensure only guest can access these pages */}
            <Route element={<GuestRoute/>}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>


            <Route path="/profile" element={<Profile />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>

  );
}

export default App;
