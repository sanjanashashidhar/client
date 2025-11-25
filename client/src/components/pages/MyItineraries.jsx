import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { itineraryAPI } from '../services/api';

// Destination fallback images
const destinationImages = {
  'bali': 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
  'paris': 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800',
  'tokyo': 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800',
  'taj mahal': 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800',
  'jaipur': 'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800',
  'kerala': 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800',
  'goa': 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800',
  'varanasi': 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=800',
  'default': 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800'
};

const MyItineraries = () => {
  const [itineraries, setItineraries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyItineraries();
  }, []);

  const fetchMyItineraries = async () => {
    try {
      const response = await itineraryAPI.getMy();
      // Backend returns array directly
      const itinerariesData = Array.isArray(response.data) ? response.data : [];
      setItineraries(itinerariesData);
    } catch (err) {
      console.error('Error fetching my itineraries:', err);
    } finally {
      setLoading(false);
    }
  };

  const getDestinationImage = (destination) => {
    if (!destination) return destinationImages.default;
    const destName = (typeof destination === 'string' ? destination : destination.title || '').toLowerCase();
    for (const [key, image] of Object.entries(destinationImages)) {
      if (destName.includes(key)) return image;
    }
    return destinationImages.default;
  };

  if (loading) {
    return (
      <div style={{ background: 'var(--light-bg)', minHeight: '100vh', paddingTop: '3rem' }}>
        <div className="container">
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3" style={{ color: 'var(--text-muted)' }}>Loading your itineraries...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: 'var(--light-bg)', minHeight: '100vh', paddingBottom: '3rem' }}>
      <style>{`
        .my-itinerary-card:hover {
          transform: translateY(-8px) scale(1.02);
          box-shadow: 0 20px 40px rgba(255, 107, 53, 0.25) !important;
        }
        
        .my-itinerary-card:hover .my-itinerary-img {
          transform: scale(1.1);
        }
        
        body.dark-mode .my-itinerary-card {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        body.dark-mode .my-itinerary-card:hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(255, 125, 77, 0.4);
          box-shadow: 0 20px 40px rgba(255, 125, 77, 0.3) !important;
        }
      `}</style>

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
            🗺️ My Itineraries
          </h1>
          <p style={{ fontSize: '1.25rem', opacity: 0.9, marginBottom: '1.5rem' }}>
            Your personalized travel plans
          </p>
          <Link to="/create-itinerary" className="btn btn-light btn-lg" style={{ 
            fontWeight: '600',
            padding: '0.75rem 2rem',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
          }}>
            ➕ Create New Itinerary
          </Link>
        </div>
      </div>

      <div className="container">
        {itineraries.length === 0 ? (
          <div className="text-center py-5">
            <div style={{ fontSize: '5rem', marginBottom: '1rem' }}>📋</div>
            <h3 className="mb-3" style={{ color: 'var(--text-dark)' }}>No Itineraries Yet</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
              Create your first trip itinerary to start planning!
            </p>
            <Link to="/create-itinerary" className="btn btn-primary btn-lg">
              ➕ Create Your First Itinerary
            </Link>
          </div>
        ) : (
          <div className="row g-4">
            {itineraries.map((itinerary) => (
              <div key={itinerary._id} className="col-md-6 col-lg-4">
                <Link 
                  to={`/itineraries/${itinerary._id}`} 
                  className="text-decoration-none"
                  style={{ display: 'block', height: '100%' }}
                >
                  <div className="card h-100 border-0 shadow-sm my-itinerary-card" style={{ 
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    cursor: 'pointer',
                    overflow: 'hidden',
                    background: 'var(--card-bg)'
                  }}>
                    {/* Image with Badge */}
                    <div style={{ 
                      height: '220px', 
                      overflow: 'hidden',
                      position: 'relative',
                      background: 'linear-gradient(135deg, #FF6B35 0%, #E55A2B 100%)'
                    }}>
                      <img 
                        src={getDestinationImage(itinerary.destination)} 
                        alt={itinerary.title}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          transition: 'transform 0.5s ease'
                        }}
                        className="my-itinerary-img"
                      />
                      <div style={{
                        position: 'absolute',
                        top: '1rem',
                        right: '1rem',
                        background: 'rgba(255, 255, 255, 0.95)',
                        backdropFilter: 'blur(10px)',
                        padding: '0.5rem 1rem',
                        borderRadius: '2rem',
                        fontWeight: '700',
                        fontSize: '0.875rem',
                        color: '#FF6B35',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                      }}>
                        {itinerary.numberOfDays || '0'} Days
                      </div>
                    </div>

                    <div className="card-body" style={{ padding: '1.5rem' }}>
                      <h5 className="card-title mb-3" style={{ 
                        color: 'var(--text-dark)',
                        fontWeight: '700',
                        fontSize: '1.375rem',
                        lineHeight: '1.3',
                        display: '-webkit-box',
                        WebkitLineClamp: '2',
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}>
                        {itinerary.title}
                      </h5>
                      
                      <div className="d-flex flex-column gap-2 mb-3">
                        <div className="d-flex align-items-center" style={{ 
                          color: 'var(--text-muted)',
                          fontSize: '0.9375rem'
                        }}>
                          <span style={{ 
                            marginRight: '0.75rem',
                            fontSize: '1.125rem',
                            width: '24px'
                          }}>📍</span>
                          <span style={{ flex: 1 }}>
                            {typeof itinerary.destination === 'string' 
                              ? itinerary.destination 
                              : itinerary.destination?.title || 'Destination'}
                          </span>
                        </div>
                        
                        {itinerary.startDate && (
                          <div className="d-flex align-items-center" style={{ 
                            color: 'var(--text-muted)',
                            fontSize: '0.9375rem'
                          }}>
                            <span style={{ 
                              marginRight: '0.75rem',
                              fontSize: '1.125rem',
                              width: '24px'
                            }}>📅</span>
                            <span>{new Date(itinerary.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                          </div>
                        )}
                        
                        {itinerary.travelers && (
                          <div className="d-flex align-items-center" style={{ 
                            color: 'var(--text-muted)',
                            fontSize: '0.9375rem'
                          }}>
                            <span style={{ 
                              marginRight: '0.75rem',
                              fontSize: '1.125rem',
                              width: '24px'
                            }}>👥</span>
                            <span>{itinerary.travelers} {itinerary.travelers === 1 ? 'Traveler' : 'Travelers'}</span>
                          </div>
                        )}
                      </div>

                      <div style={{
                        paddingTop: '1rem',
                        borderTop: '1px solid var(--border-color)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}>
                        {itinerary.budget ? (
                          <div style={{
                            background: 'linear-gradient(135deg, #FF6B35 0%, #E55A2B 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            fontWeight: '700',
                            fontSize: '1.125rem'
                          }}>
                            ₹{itinerary.budget.toLocaleString()}
                          </div>
                        ) : (
                          <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                            Budget not set
                          </div>
                        )}
                        <span style={{
                          color: '#FF6B35',
                          fontWeight: '600',
                          fontSize: '0.875rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.25rem'
                        }}>
                          View Details →
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyItineraries;
