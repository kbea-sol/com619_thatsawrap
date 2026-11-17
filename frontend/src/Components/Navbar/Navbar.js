import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../api/auth/AuthContext';
import './Navbar.css';

// shows the navigation bar at the top
// the hamburger button opens a dropdown menu
function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const { user, logout } = useAuthContext();
    const navigate = useNavigate();

    // handles logout action
    function handleLogout() {
        logout();
        navigate('/');
    }

    return (
        <nav className="navbar">
            <div className="navbar-brand">
                <h2>That's a wrap!</h2>
            </div>
            <button
                className="navbar-toggle"
                onClick={() => setMenuOpen(!menuOpen)}
            >
                &#9776;
            </button>
            {menuOpen && (
                <ul className="navbar-menu">
                    <li><Link to="/">Home</Link></li>
                    {user ? (
                        <>
                            <li className="navbar-user">{user.username}</li>
                            <li><Link to="/profile">My Profile</Link></li>
                            <li><Link to="/">Saved Recipes</Link></li>
                            <li><Link to="/create-recipe">Create Recipe</Link></li>
                            <li><button onClick={handleLogout}>Log out</button></li>
                        </>
                    ) : (
                        <>
                            <li><Link to="/login">Login</Link></li>
                            <li><Link to="/register">Register</Link></li>
                        </>
                    )}
                </ul>
            )}
        </nav>
    );
}

export default Navbar;
