import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { destinationAPI } from '../services/api';
import './TopLocations.css';

const TopLocations = () => {
  const [topDestinations, setTopDestinations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTopDestinations();
  }, []);

  const fetchTopDestinations = async () => {
    try {
      const response = await destinationAPI.getAll({ limit: 6 });
      setTopDestinations(response.data.slice(0, 6));
    } catch (error) {
      console.error('Error fetching top destinations:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="top-locations-section">
        <div className="container">
          <div className="section-header">
            <h2>Top Destinations</h2>
            <p>Loading amazing places...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="top-locations-section">
      <div className="container">
        <div className="section-header">
          <span className="section-badge">✈️ Popular Destinations</span>
          <h2 className="section-title">Discover Top Travel Spots</h2>
          <p className="section-description">
            Explore the most loved destinations handpicked by our community of travelers
          </p>
        </div>

        <div className="locations-grid">
          {topDestinations.map((destination, index) => (
            <Link
              key={destination._id}
              to={`/destinations/${destination._id}`}
              className="location-card"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="location-image-wrapper">
                <img
                  src={destination.photos?.[0] || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800'}
                  alt={destination.title}
                  className="location-image"
                />
                <div className="location-overlay"></div>
                
                {/* Rating Badge */}
                {destination.averageRating > 0 && (
                  <div className="rating-badge">
                    ⭐ {destination.averageRating.toFixed(1)}
                  </div>
                )}
              </div>

              <div className="location-content">
                <div className="location-header">
                  <h3 className="location-title">{destination.title}</h3>
                  <span className="location-icon">→</span>
                </div>
                <p className="location-subtitle">
                  📍 {destination.city}, {destination.country}
                </p>
                <p className="location-description">
                  {destination.summary?.slice(0, 100) || destination.description?.slice(0, 100)}...
                </p>
                
                {/* Tags */}
                {destination.tags && destination.tags.length > 0 && (
                  <div className="location-tags">
                    {destination.tags.slice(0, 3).map((tag, idx) => (
                      <span key={idx} className="location-tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="location-footer">
                  <span className="view-details">View Details</span>
                  <span className="arrow-icon">→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="view-all-section">
          <Link to="/destinations" className="btn btn-view-all">
            View All Destinations
            <span className="btn-arrow">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default TopLocations;
