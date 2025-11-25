import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import '../../styles/Reviews.css';

const ReviewList = ({ reviewType, itemId, refreshTrigger }) => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [filteredReviews, setFilteredReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    totalReviews: 0,
    averageRating: 0,
    filters: { locations: [], activities: [] }
  });
  const [filters, setFilters] = useState({
    location: '',
    activity: '',
    rating: ''
  });

  useEffect(() => {
    fetchReviews();
  }, [reviewType, itemId, refreshTrigger]);

  useEffect(() => {
    applyFilters();
  }, [reviews, filters]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/reviews/${reviewType}/${itemId}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch reviews');
      }

      setReviews(data.reviews || []);
      setStats({
        totalReviews: data.totalReviews || 0,
        averageRating: data.averageRating || 0,
        filters: data.filters || { locations: [], activities: [] }
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...reviews];

    if (filters.location) {
      filtered = filtered.filter(r => r.location === filters.location);
    }
    if (filters.activity) {
      filtered = filtered.filter(r => r.activity === filters.activity);
    }
    if (filters.rating) {
      filtered = filtered.filter(r => r.rating === parseInt(filters.rating));
    }

    setFilteredReviews(filtered);
  };

  const handleDelete = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/reviews/${reviewId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete review');
      }

      // Remove from local state
      setReviews(reviews.filter(r => r._id !== reviewId));
      alert('Review deleted successfully');
    } catch (err) {
      alert(err.message);
    }
  };

  const renderStars = (rating) => {
    return (
      <div className="review-stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <span key={star} className={star <= rating ? 'star-filled' : 'star-empty'}>
            ⭐
          </span>
        ))}
      </div>
    );
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading reviews...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger">
        ⚠️ {error}
      </div>
    );
  }

  return (
    <div className="reviews-container">
      {/* Reviews Header with Stats */}
      <div className="reviews-header">
        <div className="reviews-stats">
          <div className="average-rating">
            <span className="rating-number">{stats.averageRating.toFixed(1)}</span>
            {renderStars(Math.round(stats.averageRating))}
            <span className="total-reviews">Based on {stats.totalReviews} reviews</span>
          </div>
        </div>

        {/* Filters */}
        {(stats.filters.locations.length > 0 || stats.filters.activities.length > 0) && (
          <div className="reviews-filters">
            <h4>🔍 Filter Reviews</h4>
            <div className="filter-row">
              {/* Location Filter */}
              {stats.filters.locations.length > 0 && (
                <div className="filter-group">
                  <label>📍 Location</label>
                  <select
                    className="form-control"
                    value={filters.location}
                    onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                  >
                    <option value="">All Locations</option>
                    {stats.filters.locations.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Activity Filter */}
              {stats.filters.activities.length > 0 && (
                <div className="filter-group">
                  <label>🎯 Activity</label>
                  <select
                    className="form-control"
                    value={filters.activity}
                    onChange={(e) => setFilters({ ...filters, activity: e.target.value })}
                  >
                    <option value="">All Activities</option>
                    {stats.filters.activities.map((act) => (
                      <option key={act} value={act}>
                        {act}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Rating Filter */}
              <div className="filter-group">
                <label>⭐ Rating</label>
                <select
                  className="form-control"
                  value={filters.rating}
                  onChange={(e) => setFilters({ ...filters, rating: e.target.value })}
                >
                  <option value="">All Ratings</option>
                  <option value="5">5 Stars</option>
                  <option value="4">4 Stars</option>
                  <option value="3">3 Stars</option>
                  <option value="2">2 Stars</option>
                  <option value="1">1 Star</option>
                </select>
              </div>

              {/* Clear Filters */}
              {(filters.location || filters.activity || filters.rating) && (
                <button
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => setFilters({ location: '', activity: '', rating: '' })}
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Reviews List */}
      <div className="reviews-list">
        {filteredReviews.length === 0 ? (
          <div className="no-reviews">
            <p>😔 No reviews found{(filters.location || filters.activity || filters.rating) ? ' with the selected filters' : ' yet'}.</p>
            {reviews.length > 0 && <button className="btn btn-link" onClick={() => setFilters({ location: '', activity: '', rating: '' })}>Clear filters to see all reviews</button>}
          </div>
        ) : (
          filteredReviews.map((review) => (
            <div key={review._id} className="review-card">
              <div className="review-header">
                <div className="review-user-info">
                  <div className="user-avatar">
                    {review.userName ? review.userName.charAt(0).toUpperCase() : review.user?.name?.charAt(0).toUpperCase() || '?'}
                  </div>
                  <div>
                    <h5 className="user-name">{review.userName || review.user?.name || 'Anonymous'}</h5>
                    <p className="review-date">{formatDate(review.createdAt)}</p>
                  </div>
                </div>
                {renderStars(review.rating)}
              </div>

              <h4 className="review-title">{review.title}</h4>
              <p className="review-comment">{review.comment}</p>

              {/* Meta Information */}
              <div className="review-meta">
                {review.location && (
                  <span className="review-badge">📍 {review.location}</span>
                )}
                {review.activity && (
                  <span className="review-badge">🎯 {review.activity}</span>
                )}
                {review.visitDate && (
                  <span className="review-badge">📅 Visited {formatDate(review.visitDate)}</span>
                )}
              </div>

              {/* Delete button for own reviews or admin */}
              {user && (review.user && review.user._id === user._id || user.role === 'admin') && (
                <button
                  className="btn btn-outline-danger btn-sm mt-3"
                  onClick={() => handleDelete(review._id)}
                >
                  🗑️ Delete Review
                  {user.role === 'admin' && review.user && review.user._id !== user._id && (
                    <span className="ms-1">(Admin)</span>
                  )}
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ReviewList;
