import './Header.css';
import { useAuthContext } from '../../api/auth/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

function Header() {
  //retrieve authorisation context. This is initalised on app startup.
  const { user, logout } = useAuthContext();
  const navigate = useNavigate()
  return (
    <header className="AppHeader">
      <h1>That's a wrap!</h1>
      <nav className="homebar">
        <ul>
          <li>
            <Link to="/">
              <button>Home</button>
            </Link>
          </li>
          <li>
            {user ? (
              <>
                <Link to="/profile">
                  <button>Profile</button>
                </Link>
                <button onClick={handleLogout}>Logout</button>
              </>
            ) : (
              <div>
                <Link to="/login">
                  <button>Login</button>
                </Link>

                <Link to="/register">
                  <button>Register</button>
                </Link>
              </div>
            )}
          </li>
        </ul>
      </nav>
    </header>
  );

  function handleLogout(){
    logout()
    navigate('/')
  }

}

export default Header;
