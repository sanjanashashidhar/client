import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { destinationAPI, reviewAPI, favoriteAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ReviewForm from '../reviews/ReviewForm';
import ReviewList from '../reviews/ReviewList';
import './Destinations.css';

const DestinationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [destination, setDestination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [addingToFavorites, setAddingToFavorites] = useState(false);
  const [reviewRefreshTrigger, setReviewRefreshTrigger] = useState(0);

  useEffect(() => {
    fetchDestination();
  }, [id]);

  const fetchDestination = async () => {
    try {
      const response = await destinationAPI.getById(id);
      console.log('Destination data:', response.data);
      setDestination(response.data);
    } catch (err) {
      console.error('Error fetching destination:', err);
      setError(err.response?.data?.error || 'Failed to load destination');
    } finally {
      setLoading(false);
    }
  };

  const addToFavorites = async () => {
    if (!isAuthenticated) {
      setMessage({ type: 'warning', text: 'Please login to add favorites' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      return;
    }

    setAddingToFavorites(true);
    try {
      await favoriteAPI.add(id);
      setMessage({ type: 'success', text: 'Added to favorites!' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (err) {
      console.error('Error adding to favorites:', err);
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to add to favorites' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } finally {
      setAddingToFavorites(false);
    }
  };

  const handlePlanItinerary = () => {
    if (!isAuthenticated) {
      setMessage({ type: 'warning', text: 'Please login to plan itineraries' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      return;
    }
    navigate('/create-itinerary', { 
      state: { 
        destination: destination.title || `${destination.city}, ${destination.country}` 
      } 
    });
  };

  const handleReviewSubmitted = () => {
    // Trigger refresh of review list
    setReviewRefreshTrigger(prev => prev + 1);
    setMessage({ type: 'success', text: 'Review submitted successfully!' });
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    // Scroll to reviews section
    document.getElementById('reviews-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="container my-5">
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3" style={{ color: 'var(--text-muted)' }}>Loading destination details...</p>
        </div>
      </div>
    );
  }

  if (error || !destination) {
    return (
      <div className="container my-5">
        <div className="text-center py-5">
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🗺️</div>
          <h3 style={{ color: 'var(--text-dark)' }}>Destination Not Found</h3>
          <p style={{ color: 'var(--text-muted)' }}>{error || 'The destination you\'re looking for doesn\'t exist.'}</p>
          <Link to="/destinations" className="btn btn-primary btn-lg mt-3">
            ← Back to Destinations
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: 'var(--light-bg)', minHeight: '100vh', paddingBottom: '3rem' }}>
      {/* Alert Messages */}
      {message.text && (
        <div className="container pt-3">
          <div className={`alert alert-${message.type} alert-dismissible fade show`} role="alert">
            {message.text}
            <button type="button" className="btn-close" onClick={() => setMessage({ type: '', text: '' })}></button>
          </div>
        </div>
      )}

      {/* Hero Section with Image */}
      <div style={{
        background: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.7)), url(${destination.photos?.[0] || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200'})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: '5rem 0',
        color: 'white',
        marginBottom: '3rem'
      }}>
        <div className="container">
          <div className="row">
            <div className="col-lg-8 mx-auto text-center">
              <h1 style={{ fontSize: '3.5rem', fontWeight: 'bold', marginBottom: '1rem', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
                {destination.title}
              </h1>
              <div style={{ fontSize: '1.5rem', marginBottom: '1rem', opacity: 0.95 }}>
                📍 {destination.city}, {destination.country}
              </div>
              {destination.continent && (
                <div style={{ fontSize: '1.125rem', opacity: 0.85, marginBottom: '1.5rem' }}>
                  🌍 {destination.continent}
                </div>
              )}
              {destination.averageRating > 0 && (
                <div style={{ fontSize: '1.25rem', color: '#fbbf24' }}>
                  ⭐ {destination.averageRating.toFixed(1)} / 5.0
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        {/* Quick Actions Bar */}
        <div className="card border-0 shadow-sm mb-4" style={{ background: 'var(--card-bg)' }}>
          <div className="card-body">
            <div className="row align-items-center">
              <div className="col-md-8">
                <h5 className="mb-2" style={{ color: 'var(--text-dark)' }}>Ready to explore {destination.city}?</h5>
                <p className="mb-0" style={{ color: 'var(--text-muted)' }}>
                  {destination.summary || 'Start planning your perfect trip today'}
                </p>
              </div>
              <div className="col-md-4">
                <div className="d-flex gap-2 flex-wrap justify-content-md-end mt-3 mt-md-0">
                  <button 
                    onClick={addToFavorites} 
                    className="btn btn-outline-danger"
                    disabled={addingToFavorites}
                  >
                    {addingToFavorites ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Adding...
                      </>
                    ) : (
                      <>❤️ Like</>
                    )}
                  </button>
                  <button 
                    onClick={handlePlanItinerary}
                    className="btn btn-primary"
                  >
                    📋 Plan Itinerary
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="row g-4">
          {/* Left Column - Main Content */}
          <div className="col-lg-8">
            {/* About Section */}
            <div className="card border-0 shadow-sm mb-4" style={{ background: 'var(--card-bg)' }}>
              <div className="card-body p-4">
                <h2 className="mb-4" style={{ color: 'var(--text-dark)', fontSize: '1.75rem', fontWeight: 'bold' }}>
                  📖 About {destination.city}
                </h2>
                <p style={{ color: 'var(--text-muted)', lineHeight: '1.8', fontSize: '1.05rem' }}>
                  {destination.description}
                </p>
              </div>
            </div>

            {/* Top Attractions */}
            {destination.attractions && destination.attractions.length > 0 && (
              <div className="card border-0 shadow-sm mb-4" style={{ background: 'var(--card-bg)' }}>
                <div className="card-body p-4">
                  <h3 className="mb-4" style={{ color: 'var(--text-dark)', fontSize: '1.5rem', fontWeight: 'bold' }}>
                    🏛️ Top Attractions
                  </h3>
                  <div className="row g-3">
                    {destination.attractions.map((attraction, index) => (
                      <div key={index} className="col-md-6">
                        <div className="card h-100 border" style={{ background: 'var(--light-bg)', borderColor: 'var(--border-color)' }}>
                          <div className="card-body">
                            <h5 className="card-title mb-2" style={{ color: 'var(--primary-color)', fontSize: '1.125rem' }}>
                              {attraction.name || attraction}
                            </h5>
                            {attraction.type && (
                              <span className="badge bg-secondary mb-2">{attraction.type}</span>
                            )}
                            {attraction.description && (
                              <p className="card-text mb-0" style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                                {attraction.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Activities & Experiences */}
            {destination.activities && destination.activities.length > 0 && (
              <div className="card border-0 shadow-sm mb-4" style={{ background: 'var(--card-bg)' }}>
                <div className="card-body p-4">
                  <h3 className="mb-4" style={{ color: 'var(--text-dark)', fontSize: '1.5rem', fontWeight: 'bold' }}>
                    🎯 Activities & Experiences
                  </h3>
                  <div className="row g-3">
                    {destination.activities.map((activity, index) => (
                      <div key={index} className="col-md-6">
                        <div className="card h-100 border" style={{ background: 'var(--light-bg)', borderColor: 'var(--border-color)' }}>
                          <div className="card-body">
                            <h5 className="card-title mb-2" style={{ color: 'var(--primary-color)', fontSize: '1.125rem' }}>
                              {activity.name || activity}
                            </h5>
                            <div className="d-flex flex-wrap gap-2 mb-2">
                              {activity.type && (
                                <span className="badge bg-info">{activity.type}</span>
                              )}
                              {activity.duration && (
                                <span className="badge bg-secondary">⏱️ {activity.duration}</span>
                              )}
                            </div>
                            {activity.description && (
                              <p className="card-text mb-0" style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                                {activity.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Dining Options */}
            {destination.dining && destination.dining.length > 0 && (
              <div className="card border-0 shadow-sm mb-4" style={{ background: 'var(--card-bg)' }}>
                <div className="card-body p-4">
                  <h3 className="mb-4" style={{ color: 'var(--text-dark)', fontSize: '1.5rem', fontWeight: 'bold' }}>
                    🍽️ Dining & Cuisine
                  </h3>
                  <div className="row g-3">
                    {destination.dining.map((restaurant, index) => (
                      <div key={index} className="col-md-6">
                        <div className="card h-100 border" style={{ background: 'var(--light-bg)', borderColor: 'var(--border-color)' }}>
                          <div className="card-body">
                            <h5 className="card-title mb-2" style={{ color: 'var(--primary-color)', fontSize: '1.125rem' }}>
                              {restaurant.name || restaurant}
                            </h5>
                            {restaurant.cuisine && (
                              <span className="badge bg-success mb-2">{restaurant.cuisine}</span>
                            )}
                            {restaurant.description && (
                              <p className="card-text mb-0" style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                                {restaurant.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Photo Gallery */}
            {destination.photos && destination.photos.length > 1 && (
              <div className="card border-0 shadow-sm mb-4" style={{ background: 'var(--card-bg)' }}>
                <div className="card-body p-4">
                  <h3 className="mb-4" style={{ color: 'var(--text-dark)', fontSize: '1.5rem', fontWeight: 'bold' }}>
                    📸 Photo Gallery
                  </h3>
                  <div className="row g-3">
                    {destination.photos.map((photo, index) => (
                      <div key={index} className="col-md-4 col-sm-6">
                        <img 
                          src={photo} 
                          alt={`${destination.title} ${index + 1}`}
                          style={{
                            width: '100%',
                            height: '200px',
                            objectFit: 'cover',
                            borderRadius: '0.5rem',
                            cursor: 'pointer',
                            transition: 'transform 0.3s ease'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Sidebar */}
          <div className="col-lg-4">
            {/* Essential Information */}
            <div className="card border-0 shadow-sm mb-4" style={{ 
              background: 'var(--card-bg)'
            }}>
              <div className="card-body p-4">
                <h4 className="mb-4" style={{ color: 'var(--text-dark)', fontSize: '1.25rem', fontWeight: 'bold' }}>
                  ℹ️ Essential Information
                </h4>
                
                {destination.bestTimeToVisit && (
                  <div className="mb-3 pb-3 border-bottom" style={{ borderColor: 'var(--border-color)' }}>
                    <h6 style={{ color: 'var(--text-dark)', fontWeight: '600', marginBottom: '0.5rem' }}>
                      🌤️ Best Time to Visit
                    </h6>
                    <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>
                      {destination.bestTimeToVisit}
                    </p>
                  </div>
                )}

                {destination.averageCost && (
                  <div className="mb-3 pb-3 border-bottom" style={{ borderColor: 'var(--border-color)' }}>
                    <h6 style={{ color: 'var(--text-dark)', fontWeight: '600', marginBottom: '0.5rem' }}>
                      ℹ️ Travel Tips
                    </h6>
                    <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>
                      {destination.averageCost}
                    </p>
                  </div>
                )}

                {destination.tags && destination.tags.length > 0 && (
                  <div className="mb-3">
                    <h6 style={{ color: 'var(--text-dark)', fontWeight: '600', marginBottom: '0.75rem' }}>
                      🏷️ Tags
                    </h6>
                    <div className="d-flex flex-wrap gap-2">
                      {destination.tags.map((tag, index) => (
                        <span 
                          key={index} 
                          className="badge"
                          style={{ 
                            background: 'var(--primary-color)', 
                            color: 'white',
                            padding: '0.5rem 0.75rem',
                            fontSize: '0.85rem'
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="d-grid gap-2 mt-4">
                  <button 
                    onClick={handlePlanItinerary}
                    className="btn btn-primary btn-lg"
                  >
                    📋 Plan Your Itinerary
                  </button>
                  <Link to="/destinations" className="btn btn-outline-secondary">
                    ← Back to Destinations
                  </Link>
                </div>
              </div>
            </div>

            {/* Recommended Stays */}
            {destination.lodging && destination.lodging.length > 0 && (
              <div className="card border-0 shadow-sm mb-4" style={{ background: 'var(--card-bg)' }}>
                <div className="card-body p-4">
                  <h4 className="mb-3" style={{ color: 'var(--text-dark)', fontSize: '1.25rem', fontWeight: 'bold' }}>
                    🏨 Recommended Stays
                  </h4>
                  <div className="d-flex flex-column gap-3">
                    {destination.lodging.map((hotel, index) => (
                      <div 
                        key={index} 
                        className="p-3 border rounded"
                        style={{ borderColor: 'var(--border-color)', background: 'var(--light-bg)' }}
                      >
                        <h6 style={{ color: 'var(--primary-color)', fontSize: '1rem', marginBottom: '0.5rem' }}>
                          {hotel.name || hotel}
                        </h6>
                        {hotel.type && (
                          <span className="badge bg-info mb-2">{hotel.type}</span>
                        )}
                        {hotel.description && (
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 0, marginTop: '0.5rem' }}>
                            {hotel.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Reviews Section */}
            <div id="reviews-section" style={{ marginTop: '5rem', paddingTop: '3rem', borderTop: '2px solid var(--border-color)' }}>
              <h3 className="mb-4" style={{ color: 'var(--text-dark)', fontSize: '2rem', fontWeight: 'bold' }}>
                📝 Reviews & Ratings
              </h3>
              
              {/* Review Form */}
              <ReviewForm 
                reviewType="destination"
                itemId={destination._id}
                onReviewSubmitted={handleReviewSubmitted}
              />

              {/* Review List */}
              <ReviewList 
                reviewType="destination"
                itemId={destination._id}
                refreshTrigger={reviewRefreshTrigger}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DestinationDetail;
