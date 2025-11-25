import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { destinationAPI, itineraryAPI, favoriteAPI } from '../services/api';
import '../../styles/Profile.css';

const Profile = () => {
  const { user, isAuthenticated } = useAuth();
  const [profile, setProfile] = useState(null);
  const [itineraries, setItineraries] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchProfileData();
    }
  }, [isAuthenticated, user]);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      
      // Fetch user's itineraries
      const itineraryResponse = await itineraryAPI.getMy();
      setItineraries(itineraryResponse.data || []);

      // Fetch user's favorites
      const favoritesResponse = await favoriteAPI.getAll();
      setFavorites(favoritesResponse.data || []);

      // Set user profile data
      setProfile(user);
    } catch (error) {
      console.error('Error fetching profile data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container my-5 text-center">
        <h2>Please log in to view your profile</h2>
        <Link to="/login" className="btn btn-primary mt-3">Go to Login</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container my-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3">Loading your profile...</p>
      </div>
    );
  }

  const stats = {
    totalItineraries: itineraries.length,
    completedTrips: itineraries.filter(i => new Date(i.endDate) < new Date()).length,
    upcomingTrips: itineraries.filter(i => new Date(i.startDate) > new Date()).length,
    favoriteDestinations: favorites.length
  };

  return (
    <div style={{ background: 'var(--light-bg)', minHeight: '100vh', paddingBottom: '3rem' }}>
      {/* Profile Header */}
      <div style={{
        background: 'linear-gradient(135deg, #FF6B35 0%, #E55A2B 50%, #CC5529 100%)',
        padding: '3rem 0',
        marginBottom: '3rem',
        color: 'white'
      }}>
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-auto">
              <div className="profile-avatar">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
            </div>
            <div className="col-md">
              <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                {user?.name || 'User'}
              </h1>
              <p style={{ fontSize: '1.125rem', opacity: 0.9, marginBottom: '0.5rem' }}>
                ✉️ {user?.email}
              </p>
              <p style={{ fontSize: '1rem', opacity: 0.85, marginBottom: 0 }}>
                🗓️ Member since {new Date(user?.createdAt || Date.now()).toLocaleDateString('en-US', { 
                  month: 'long', 
                  year: 'numeric' 
                })}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        {/* Stats Cards */}
        <div className="row g-3 mb-4">
          <div className="col-md-3 col-sm-6">
            <div className="stat-card">
              <div className="stat-icon">📋</div>
              <div className="stat-number">{stats.totalItineraries}</div>
              <div className="stat-label">Total Itineraries</div>
            </div>
          </div>
          <div className="col-md-3 col-sm-6">
            <div className="stat-card">
              <div className="stat-icon">✅</div>
              <div className="stat-number">{stats.completedTrips}</div>
              <div className="stat-label">Completed Trips</div>
            </div>
          </div>
          <div className="col-md-3 col-sm-6">
            <div className="stat-card">
              <div className="stat-icon">🚀</div>
              <div className="stat-number">{stats.upcomingTrips}</div>
              <div className="stat-label">Upcoming Trips</div>
            </div>
          </div>
          <div className="col-md-3 col-sm-6">
            <div className="stat-card">
              <div className="stat-icon">❤️</div>
              <div className="stat-number">{stats.favoriteDestinations}</div>
              <div className="stat-label">Favorite Places</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="profile-tabs">
          <button 
            className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            📊 Overview
          </button>
          <button 
            className={`tab-button ${activeTab === 'itineraries' ? 'active' : ''}`}
            onClick={() => setActiveTab('itineraries')}
          >
            📋 My Itineraries
          </button>
          <button 
            className={`tab-button ${activeTab === 'favorites' ? 'active' : ''}`}
            onClick={() => setActiveTab('favorites')}
          >
            ❤️ Favorites
          </button>
          <button 
            className={`tab-button ${activeTab === 'interests' ? 'active' : ''}`}
            onClick={() => setActiveTab('interests')}
          >
            🎯 Interests
          </button>
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="overview-section">
              <div className="row g-4">
                {/* Recent Itineraries */}
                <div className="col-lg-6">
                  <div className="content-card">
                    <h3>📋 Recent Itineraries</h3>
                    {itineraries.slice(0, 3).length > 0 ? (
                      <div className="list-group">
                        {itineraries.slice(0, 3).map((itinerary) => (
                          <Link 
                            key={itinerary._id}
                            to={`/itineraries/${itinerary._id}`}
                            className="list-item"
                          >
                            <div>
                              <h5>{itinerary.title}</h5>
                              <p className="text-muted mb-0">
                                {new Date(itinerary.startDate).toLocaleDateString()} - {new Date(itinerary.endDate).toLocaleDateString()}
                              </p>
                            </div>
                            <span className="badge-custom">
                              {Math.ceil((new Date(itinerary.endDate) - new Date(itinerary.startDate)) / (1000 * 60 * 60 * 24))} days
                            </span>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted">No itineraries yet. <Link to="/create-itinerary">Create your first one!</Link></p>
                    )}
                  </div>
                </div>

                {/* Favorite Destinations */}
                <div className="col-lg-6">
                  <div className="content-card">
                    <h3>❤️ Favorite Destinations</h3>
                    {favorites.slice(0, 3).length > 0 ? (
                      <div className="list-group">
                        {favorites.slice(0, 3).map((fav) => (
                          <Link 
                            key={fav._id}
                            to={`/destinations/${fav._id}`}
                            className="list-item"
                          >
                            <div>
                              <h5>{fav.title}</h5>
                              <p className="text-muted mb-0">
                                📍 {fav.city}, {fav.country}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted">No favorites yet. <Link to="/destinations">Explore destinations!</Link></p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Itineraries Tab */}
          {activeTab === 'itineraries' && (
            <div className="itineraries-section">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h3>📋 All My Itineraries</h3>
                <Link to="/create-itinerary" className="btn btn-primary">
                  ➕ Create New Itinerary
                </Link>
              </div>
              
              {itineraries.length > 0 ? (
                <div className="row g-4">
                  {itineraries.map((itinerary) => (
                    <div key={itinerary._id} className="col-md-6 col-lg-4">
                      <div className="itinerary-card">
                        <div className="itinerary-header">
                          <h4>{itinerary.title}</h4>
                          <span className="days-badge">
                            {Math.ceil((new Date(itinerary.endDate) - new Date(itinerary.startDate)) / (1000 * 60 * 60 * 24))} days
                          </span>
                        </div>
                        <p className="text-muted">
                          📅 {new Date(itinerary.startDate).toLocaleDateString()} - {new Date(itinerary.endDate).toLocaleDateString()}
                        </p>
                        <Link to={`/itineraries/${itinerary._id}`} className="btn btn-outline-primary btn-sm w-100">
                          View Details →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <p>📋 No itineraries yet</p>
                  <Link to="/create-itinerary" className="btn btn-primary">Create Your First Itinerary</Link>
                </div>
              )}
            </div>
          )}

          {/* Favorites Tab */}
          {activeTab === 'favorites' && (
            <div className="favorites-section">
              <h3 className="mb-4">❤️ My Favorite Destinations</h3>
              
              {favorites.length > 0 ? (
                <div className="row g-4">
                  {favorites.map((destination) => (
                    <div key={destination._id} className="col-md-6 col-lg-4">
                      <div className="destination-card">
                        {destination.photos && destination.photos[0] && (
                          <div className="destination-image">
                            <img src={destination.photos[0]} alt={destination.title} />
                          </div>
                        )}
                        <div className="destination-content">
                          <h4>{destination.title}</h4>
                          <p className="text-muted">📍 {destination.city}, {destination.country}</p>
                          <Link to={`/destinations/${destination._id}`} className="btn btn-outline-primary btn-sm w-100">
                            View Details →
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <p>❤️ No favorite destinations yet</p>
                  <Link to="/destinations" className="btn btn-primary">Explore Destinations</Link>
                </div>
              )}
            </div>
          )}

          {/* Interests Tab */}
          {activeTab === 'interests' && (
            <div className="interests-section">
              <h3 className="mb-4">🎯 Travel Interests & Preferences</h3>
              
              <div className="content-card">
                <h4>Based on your activity</h4>
                <div className="interest-tags">
                  {favorites.length > 0 && favorites.some(f => f.tags) && (
                    <>
                      {[...new Set(favorites.flatMap(f => f.tags || []))].map((tag, index) => (
                        <span key={index} className="interest-tag">
                          {tag}
                        </span>
                      ))}
                    </>
                  )}
                  {(!favorites.length || !favorites.some(f => f.tags)) && (
                    <p className="text-muted">Your travel preferences will appear here as you explore destinations</p>
                  )}
                </div>
                
                <div className="mt-4">
                  <h5>Travel Style</h5>
                  <div className="travel-style-badges">
                    {stats.totalItineraries > 5 && <span className="style-badge">🌟 Frequent Traveler</span>}
                    {favorites.length > 10 && <span className="style-badge">❤️ Destination Collector</span>}
                    {stats.upcomingTrips > 0 && <span className="style-badge">🚀 Adventure Planner</span>}
                    {stats.completedTrips > 3 && <span className="style-badge">✅ Experienced Explorer</span>}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
