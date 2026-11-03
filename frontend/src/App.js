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

      <header className="App-header">
        <div className="App-spacer"/>
        <div className="App-login">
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
      </header>
      <main className="App-main">
        <h1>Hello, world!</h1>
        <p>Welcome to That's a Wrap!</p>
      </main>


    </div>
  );
}

export default App;
