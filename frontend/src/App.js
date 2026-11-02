import logo from './logo.svg';
import './App.css';
import LoginForm from './LoginComponent/LoginForm'
// import useAuth from './api/auth/useAuth'
import {useAuthContext} from './api/auth/AuthContext'

function App() {
  //retrieve authorisation context. This is initalised on app startup.
  const {user, loading, logout} = useAuthContext()

  if(loading) return <p>Loading...</p>

  return (
    <div className="App">
        {user 
          ? 
            (<>
              <h1>{user.username}</h1>
              <button onClick={logout}>Logout</button>
            </>) 
          : 
            (<LoginForm />)
        }
    </div>
  );
}

export default App;
