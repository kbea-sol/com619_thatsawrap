import { Link } from 'react-router-dom';
import { useAuthContext } from '../../api/auth/AuthContext';
import './Homebar.css';
import {useNavigate} from 'react-router-dom';

function Homebar() {
  //retrieve authorisation context. This is initalised on app startup.
  const { user, logout } = useAuthContext();
  const navigate = useNavigate()
  return (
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
              <h1>{user.username}</h1>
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
  );

  function handleLogout(){
    logout()
    navigate('/')
  }

}



export default Homebar;
