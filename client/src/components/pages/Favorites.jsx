import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { favoriteAPI } from '../services/api';
import '../../styles/Favorites.css';

const Favorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      const response = await favoriteAPI.getAll();
      // Backend returns array of destination objects directly
      const favoritesData = Array.isArray(response.data) ? response.data : [];
      setFavorites(favoritesData);
    } catch (err) {
      console.error('Error fetching favorites:', err);
    } finally {
      setLoading(false);
    }
  };

  const removeFavorite = async (id) => {
    try {
      await favoriteAPI.remove(id);
      setFavorites(favorites.filter(f => f._id !== id));
    } catch (err) {
      console.error('Error removing favorite:', err);
      alert('Failed to remove favorite');
    }
  };

  if (loading) {
    return (
      <div style={{ background: 'var(--light-bg)', minHeight: '100vh', paddingTop: '3rem' }}>
        <div className="container">
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3" style={{ color: 'var(--text-muted)' }}>Loading your favorites...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: 'var(--light-bg)', minHeight: '100vh', paddingBottom: '3rem' }}>
      {/* Hero Section */}
      <div style={{
        background: 'linear-gradient(135deg, #FF6B35 0%, #E55A2B 50%, #CC5529 100%)',
        padding: '4rem 0',
        marginBottom: '3rem',
        color: 'white',
        textAlign: 'center'
      }}>
        <div className="container">
          <h1 style={{ fontSize: '3rem', fontWeight: 'bold', marginBottom: '1rem' }}>
            ❤️ My Favorites
          </h1>
          <p style={{ fontSize: '1.25rem', opacity: 0.9 }}>
            Your collection of dream destinations
          </p>
        </div>
      </div>

      <div className="container">
        {favorites.length === 0 ? (
          <div className="text-center py-5">
            <div style={{ fontSize: '5rem', marginBottom: '1rem' }}>💔</div>
            <h3 className="mb-3" style={{ color: 'var(--text-dark)' }}>No Favorites Yet</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
              Start exploring destinations and add them to your favorites!
            </p>
            <Link to="/destinations" className="btn btn-primary btn-lg">
              🌍 Explore Destinations
            </Link>
          </div>
        ) : (
          <div className="row g-4">
            {favorites.map((destination) => (
              <div key={destination._id} className="col-md-6 col-lg-4">
                <div className="card h-100 border-0 shadow-sm" style={{ 
                  background: 'var(--card-bg)',
                  transition: 'all 0.3s ease'
                }}>
                  {/* Image */}
                  {destination.photos && destination.photos.length > 0 && (
                    <div style={{ height: '200px', overflow: 'hidden' }}>
                      <img 
                        src={destination.photos[0]} 
                        alt={destination.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                  )}
                  
                  <div className="card-body">
                    <h5 className="card-title mb-3" style={{ 
                      color: 'var(--text-dark)',
                      fontWeight: '700',
                      fontSize: '1.25rem'
                    }}>
                      {destination.title}
                    </h5>
                    
                    <p className="mb-2" style={{ 
                      color: 'var(--text-muted)',
                      fontSize: '0.9375rem'
                    }}>
                      📍 {destination.city}, {destination.country}
                    </p>
                    
                    <p className="mb-3" style={{ 
                      color: 'var(--text-muted)',
                      fontSize: '0.875rem',
                      lineHeight: '1.6',
                      display: '-webkit-box',
                      WebkitLineClamp: '3',
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}>
                      {destination.summary}
                    </p>
                    
                    <div className="d-flex gap-2 mt-auto">
                      <Link 
                        to={`/destinations/${destination._id}`}
                        className="btn btn-primary flex-grow-1"
                        style={{ fontSize: '0.875rem' }}
                      >
                        👁️ View Details
                      </Link>
                      <button 
                        onClick={() => removeFavorite(destination._id)} 
                        className="btn btn-outline-danger"
                        style={{ fontSize: '0.875rem' }}
                        title="Remove from favorites"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
