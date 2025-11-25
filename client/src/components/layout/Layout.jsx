import { Link, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Footer from './Footer';
import Chatbot from '../chatbot/Chatbot';
import './Layout.css';

const Layout = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="container nav-container">
          <Link to="/" className="logo">
            <span className="logo-icon">✈️</span>
            Traveltrove
          </Link>

          <ul className="nav-links">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/destinations">Destinations</Link>
            </li>
            <li>
              <Link to="/itineraries">Itineraries</Link>
            </li>
            <li>
              <Link to="/groups">Groups</Link>
            </li>
            {isAuthenticated ? (
              <>
                <li>
                  <Link to="/my-itineraries">My Itineraries</Link>
                </li>
                <li>
                  <Link to="/favorites">Favorites</Link>
                </li>
                {user?.role === 'admin' && (
                  <li>
                    <Link to="/admin">Admin</Link>
                  </li>
                )}
                <li>
                  <Link to="/profile" className="profile-link" title="View Profile">
                    <div className="profile-icon">
                      {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <span className="profile-name">{user?.name}</span>
                  </Link>
                </li>
                <li>
                  <button onClick={handleLogout} className="btn btn-outline btn-sm">
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link to="/login" className="btn btn-outline btn-sm">
                    Login
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="btn btn-primary btn-sm">
                    Sign Up
                  </Link>
                </li>
              </>
            )}
            <li>
              <button 
                onClick={toggleTheme} 
                className="theme-toggle"
                aria-label="Toggle theme"
              >
                {darkMode ? '☀️' : '🌙'}
              </button>
            </li>
          </ul>
        </div>
      </nav>

      <main className="main-content">
        <Outlet />
      </main>

      <Footer />
      <Chatbot />
    </div>
  );
};

export default Layout;
