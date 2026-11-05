import { useState } from 'react';
import './Navbar.css';

// shows the navigation bar at the top
// the hamburger button opens a dropdown menu
function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);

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
                    <li><a href="/">Home</a></li>
                    <li><a href="/">My Profile</a></li>
                    <li><a href="/">Saved Recipes</a></li>
                    <li><a href="/">Log out</a></li>
                </ul>
            )}
        </nav>
    );
}

export default Navbar;
