import './App.css';
import { BrowserRouter, Routes, Route} from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Homebar from './HomebarComponent/Homebar'
import {useAuthContext} from './api/auth/AuthContext'

function App() {
  //retrieve authorisation context. This is initalised on app startup.
  const {loading} = useAuthContext()

  if(loading) return <p>Loading...</p>

  return (
    <BrowserRouter>
      <div className="App">
        <header className="App-header">
          <Homebar></Homebar>
        </header>
        <main className="App-main">
          <Routes>
            <Route path="/" element={<Home />}/>

            <Route path="/login" element={<Login />} />

            <Route path="/register" element={<Register />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>

  );
}

export default App;
