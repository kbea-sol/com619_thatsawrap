import { Link } from 'react-router-dom'
import {useAuthContext} from '../api/auth/AuthContext'
import {useNavigate} from 'react-router-dom'
import './Homebar.css';

function Homebar(){
    //retrieve authorisation context. This is initalised on app startup.
    const {user, loading, logout} = useAuthContext()
    const navigate = useNavigate();
    return(
          <nav className='homebar'>
            <ul>
                <li>
                    <Link to="/">
                        <button>Home</button>
                    </Link>
                </li>
                <li>
                    {user && !loading ? (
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
    )

    //force user back to homepage on logout
    function handleLogout(){
        logout()
        navigate('/')
    }
}



export default Homebar