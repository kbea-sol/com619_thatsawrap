import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../api/auth/AuthContext';
import { usePreferencesContext } from '../../api/pref/PreferenceContext';
import './Navbar.css';

// shows the navigation bar at the top
// the hamburger button opens a dropdown menu
function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const { user, logout } = useAuthContext();
    const { darkMode, setDarkMode, metricUnits, setMetricUnits } = usePreferencesContext();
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
                aria-label="Toggle menu"
                onClick={() => setMenuOpen(!menuOpen)}
            >
                &#9776;
            </button>
            {menuOpen && (
                <ul className="navbar-menu">
                    {user && (
                        <li className="navbar-user">{user.username}</li>
                    )}
                    <li><Link to="/">Home</Link></li>
                    {user ? (
                        <>
                            <li><Link to="/profile">My Profile</Link></li>
                            <li><Link to="/">Saved Recipes</Link></li>
                            <li><Link to="/create-recipe">Create Recipe</Link></li>
                        </>
                    ) : (
                        <>
                            <li><Link to="/login">Login</Link></li>
                            <li><Link to="/register">Register</Link></li>
                        </>
                    )}
                    <li className="navbar-setting">
                        <label className="switch">
                            <input
                                type="checkbox"
                                checked={darkMode}
                                onChange={() => setDarkMode(prev => !prev)}
                                aria-label="Toggle dark mode"
                            />
                            <span className="slider"></span>
                        </label>
                        <span>Dark Mode</span>
                    </li>

                    <li className="navbar-setting">
                        <label className="switch">
                            <input
                                type="checkbox"
                                checked={metricUnits}
                                onChange={() => setMetricUnits(prev => !prev)}
                                aria-label="Toggle unit type"
                            />
                            <span className="slider"></span>
                        </label>
                        <span>Metric</span>
                    </li>
                    {user && (
                        <li><button onClick={handleLogout}>Log out</button></li>
                    )}
                </ul>
            )}
        </nav>
    );
}

export default Navbar;
