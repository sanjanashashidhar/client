import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { itineraryAPI } from '../services/api';
import './Itinerary.css';

const ItineraryDetail = () => {
  const { id } = useParams();
  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchItinerary();
  }, [id]);

  const fetchItinerary = async () => {
    try {
      const response = await itineraryAPI.getById(id);
      setItinerary(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  if (!itinerary) {
    return (
      <div className="container my-5">
        <div className="text-center py-5">
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📋</div>
          <h3 className="mb-3">Itinerary Not Found</h3>
          <p className="text-muted mb-4">The itinerary you're looking for doesn't exist.</p>
          <Link to="/itineraries" className="btn btn-primary btn-lg">
            Back to Itineraries
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="saved-page">
      {/* Hero Section */}
      <div className="saved-hero">
        <div className="saved-hero-overlay">
          <h1 className="saved-title">{itinerary.title}</h1>
          <p className="saved-sub">
            {itinerary.destination?.title 
              ? `${itinerary.destination.title} - ${itinerary.destination.city}, ${itinerary.destination.country}` 
              : itinerary.destination}
          </p>
        </div>
      </div>

      {/* Body */}
      <div className="saved-container">
        <div className="saved-card">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="section-heading">Trip Details</h2>
            <Link to="/itineraries" className="btn btn-outline-primary">
              ← Back
            </Link>
          </div>

          <div className="summary-grid">
            <p>
              <strong>Destination</strong>
              <span>
                {itinerary.destination?.title 
                  ? `${itinerary.destination.title} - ${itinerary.destination.city}, ${itinerary.destination.country}` 
                  : itinerary.destination}
              </span>
            </p>
            {itinerary.startDate && (
              <p>
                <strong>Start Date</strong>
                <span>{new Date(itinerary.startDate).toLocaleDateString()}</span>
              </p>
            )}
            {itinerary.endDate && (
              <p>
                <strong>End Date</strong>
                <span>{new Date(itinerary.endDate).toLocaleDateString()}</span>
              </p>
            )}
            {itinerary.numberOfDays && (
              <p>
                <strong>Number of Days</strong>
                <span>{itinerary.numberOfDays} days</span>
              </p>
            )}
            {itinerary.budget && (
              <p>
                <strong>Budget</strong>
                <span>₹{itinerary.budget}</span>
              </p>
            )}
            {itinerary.travelers && (
              <p>
                <strong>Travelers</strong>
                <span>{itinerary.travelers} {itinerary.travelers === 1 ? 'person' : 'people'}</span>
              </p>
            )}
            {itinerary.notes && (
              <p>
                <strong>Notes</strong>
                <span>{itinerary.notes}</span>
              </p>
            )}
          </div>

          {itinerary.activities && itinerary.activities.length > 0 && (
            <>
              <hr className="divider" />
              <h3 className="section-heading" style={{ fontSize: '1.25rem' }}>Activities</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {itinerary.activities.map((activity, index) => (
                  <span key={index} className="tag">
                    {activity}
                  </span>
                ))}
              </div>
            </>
          )}

          {itinerary.dayPlans && itinerary.dayPlans.length > 0 && (
            <>
              <hr className="divider" />
              <h2 className="section-heading">Daily Plan</h2>
              
              {itinerary.dayPlans.map((day, index) => (
                <div key={index} className="saved-day-card">
                  <div className="saved-day-heading">
                    <span className="saved-day-number">Day {index + 1}</span>
                    <div className="saved-divider-line"></div>
                  </div>

                  {day.activities && day.activities.length > 0 && (
                    <div className="saved-slot">
                      <h4>📋 Activities</h4>
                      <ul>
                        {day.activities.map((activity, actIndex) => (
                          <li key={actIndex}>
                            {activity.time && (
                              <span className="saved-cat">🕐 {activity.time}</span>
                            )}
                            <div style={{ flex: 1 }}>
                              <div style={{ fontWeight: 600, fontSize: '0.9375rem', marginBottom: '0.25rem' }}>
                                {activity.activity}
                              </div>
                              {activity.location && (
                                <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                  📍 {activity.location}
                                </div>
                              )}
                              {activity.notes && (
                                <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                  💡 {activity.notes}
                                </div>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </>
          )}

          {itinerary.description && (
            <>
              <hr className="divider" />
              <h3 className="section-heading" style={{ fontSize: '1.25rem' }}>Description</h3>
              <p style={{ color: 'var(--text-muted)', lineHeight: '1.7' }}>
                {itinerary.description}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ItineraryDetail;
