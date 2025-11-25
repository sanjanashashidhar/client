import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import '../../styles/Reviews.css';

const ReviewForm = ({ reviewType, itemId, onReviewSubmitted }) => {
  const { isAuthenticated, user } = useAuth();
  const [formData, setFormData] = useState({
    rating: 0,
    title: '',
    comment: '',
    location: '',
    activity: '',
    visitDate: ''
  });
  const [hoveredRating, setHoveredRating] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showLoginMessage, setShowLoginMessage] = useState(false);

  const activities = [
    'Sightseeing',
    'Beach & Relaxation',
    'Culture & Adventure',
    'Food & Dining',
    'Shopping',
    'History & Sightseeing',
    'Nature & Photography',
    'Entertainment & Culture',
    'Sports & Recreation',
    'Nightlife & Parties',
    'Spiritual & Wellness',
    'Technology & Innovation'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      setShowLoginMessage(true);
      setError('You must be logged in to leave a review');
      setTimeout(() => setShowLoginMessage(false), 5000);
      return;
    }

    if (formData.rating === 0) {
      setError('Please select a rating');
      return;
    }

    if (formData.comment.length < 10) {
      setError('Review must be at least 10 characters long');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const payload = {
        reviewType,
        [reviewType]: itemId,
        ...formData
      };

      const response = await fetch('http://localhost:5000/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit review');
      }

      // Reset form
      setFormData({
        rating: 0,
        title: '',
        comment: '',
        location: '',
        activity: '',
        visitDate: ''
      });

      // Notify parent component
      if (onReviewSubmitted) {
        onReviewSubmitted(data);
      }

      alert('Review submitted successfully! 🎉');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const renderStars = () => {
    return [1, 2, 3, 4, 5].map((star) => (
      <button
        key={star}
        type="button"
        className={`star-button ${
          star <= (hoveredRating || formData.rating) ? 'active' : ''
        }`}
        onClick={() => setFormData({ ...formData, rating: star })}
        onMouseEnter={() => setHoveredRating(star)}
        onMouseLeave={() => setHoveredRating(0)}
      >
        ⭐
      </button>
    ));
  };

  return (
    <div className="review-form-container">
      <h3 className="review-form-title">✍️ Write a Review</h3>
      
      {showLoginMessage && (
        <div className="alert alert-warning login-alert">
          🔒 Please <a href="/login" className="alert-link">log in</a> or <a href="/register" className="alert-link">register</a> to leave a review.
        </div>
      )}

      {error && !showLoginMessage && (
        <div className="alert alert-danger">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="review-form">
        {/* Rating */}
        <div className="form-group">
          <label className="form-label">Rating *</label>
          <div className="star-rating">
            {renderStars()}
            <span className="rating-text">
              {formData.rating > 0 ? `${formData.rating} out of 5 stars` : 'Select a rating'}
            </span>
          </div>
        </div>

        {/* Title */}
        <div className="form-group">
          <label htmlFor="title" className="form-label">Review Title *</label>
          <input
            type="text"
            id="title"
            name="title"
            className="form-control"
            placeholder="Sum up your experience"
            value={formData.title}
            onChange={handleChange}
            required
            disabled={!isAuthenticated}
          />
        </div>

        {/* Comment */}
        <div className="form-group">
          <label htmlFor="comment" className="form-label">Your Review * (min. 10 characters)</label>
          <textarea
            id="comment"
            name="comment"
            className="form-control"
            rows="5"
            placeholder="Share your experience with other travelers..."
            value={formData.comment}
            onChange={handleChange}
            required
            disabled={!isAuthenticated}
          />
          <small className="char-count">{formData.comment.length} characters</small>
        </div>

        {/* Location */}
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="location" className="form-label">Location (Optional)</label>
            <input
              type="text"
              id="location"
              name="location"
              className="form-control"
              placeholder="e.g., Paris, Bali"
              value={formData.location}
              onChange={handleChange}
              disabled={!isAuthenticated}
            />
          </div>

          {/* Activity */}
          <div className="form-group">
            <label htmlFor="activity" className="form-label">Activity Type (Optional)</label>
            <select
              id="activity"
              name="activity"
              className="form-control"
              value={formData.activity}
              onChange={handleChange}
              disabled={!isAuthenticated}
            >
              <option value="">Select an activity</option>
              {activities.map((activity) => (
                <option key={activity} value={activity}>
                  {activity}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Visit Date */}
        <div className="form-group">
          <label htmlFor="visitDate" className="form-label">Visit Date (Optional)</label>
          <input
            type="date"
            id="visitDate"
            name="visitDate"
            className="form-control"
            value={formData.visitDate}
            onChange={handleChange}
            max={new Date().toISOString().split('T')[0]}
            disabled={!isAuthenticated}
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="btn btn-primary btn-submit"
          disabled={loading || !isAuthenticated}
        >
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm me-2"></span>
              Submitting...
            </>
          ) : (
            <>📝 Submit Review</>
          )}
        </button>

        {!isAuthenticated && (
          <p className="text-center mt-3 auth-notice">
            Please log in to submit a review
          </p>
        )}
      </form>
    </div>
  );
};

export default ReviewForm;
