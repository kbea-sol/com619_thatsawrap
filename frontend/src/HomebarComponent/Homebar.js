import { Link } from 'react-router-dom'
import {useAuthContext} from '../api/auth/AuthContext'
import './Homebar.css';

function Homebar(){
    //retrieve authorisation context. This is initalised on app startup.
    const {user, logout} = useAuthContext()
    return(
          <nav className='homebar'>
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
                        <button onClick={logout}>Logout</button>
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
}

export default Homebar