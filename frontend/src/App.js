import logo from './logo.svg';
import './App.css';
import LoginForm from './LoginComponent/LoginForm'
import useAuth from './api/auth/useAuth'

function App() {
  const {user, setUser, loading, logout} = useAuth()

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
            (<LoginForm onLogin={setUser} />)
        }
    </div>
  );
}

export default App;
