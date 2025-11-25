import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { itineraryAPI, destinationAPI } from '../services/api';

// Destination fallback images
const destinationImages = {
  'bali': 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
  'paris': 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800',
  'tokyo': 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800',
  'santorini': 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800',
  'iceland': 'https://images.unsplash.com/photo-1504893524553-b855bce32c67?w=800',
  'dubai': 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800',
  'new zealand': 'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?w=800',
  'switzerland': 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800',
  'default': 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800'
};

const Itineraries = () => {
  const [itineraries, setItineraries] = useState([]);
  const [filteredItineraries, setFilteredItineraries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchItineraries();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [itineraries, searchTerm]);

  const fetchItineraries = async () => {
    try {
      const response = await itineraryAPI.getAll();
      const itinerariesData = Array.isArray(response.data) ? response.data : [];
      setItineraries(itinerariesData);
    } catch (err) {
      console.error('Error fetching itineraries:', err);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...itineraries];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(i => {
        const destText = typeof i.destination === 'string' 
          ? i.destination 
          : `${i.destination?.title || ''} ${i.destination?.city || ''} ${i.destination?.country || ''}`;
        
        return i.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
               destText.toLowerCase().includes(searchTerm.toLowerCase());
      });
    }

    setFilteredItineraries(filtered);
  };

  const getDestinationImage = (destination) => {
    if (!destination) return destinationImages.default;
    const destName = (typeof destination === 'string' ? destination : destination.title || '').toLowerCase();
    
    for (const [key, image] of Object.entries(destinationImages)) {
      if (destName.includes(key)) {
        return image;
      }
    }
    return destinationImages.default;
  };

  if (loading) {
    return (
      <div className="container my-5">
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3 text-muted">Loading itineraries...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: 'var(--light-bg)', minHeight: '100vh', paddingBottom: '3rem' }}>
      <style>{`
        .itinerary-card-hover:hover {
          transform: translateY(-8px) scale(1.02);
          box-shadow: 0 20px 40px rgba(255, 107, 53, 0.25) !important;
        }
        
        .itinerary-card-hover:hover .itinerary-card-img {
          transform: scale(1.1);
        }
        
        body.dark-mode .itinerary-card-hover {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        body.dark-mode .itinerary-card-hover:hover {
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
            ✈️ Trip Itineraries
          </h1>
          <p style={{ fontSize: '1.25rem', opacity: 0.9 }}>
            Discover and plan your perfect adventure
          </p>
        </div>
      </div>

      <div className="container">
        {/* Filter Bar */}
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body">
            <div className="row g-3 align-items-center">
              <div className="col-md-8">
                <div className="input-group">
                  <span className="input-group-text bg-white border-end-0">
                    <svg width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z"/>
                    </svg>
                  </span>
                  <input 
                    type="text"
                    className="form-control border-start-0"
                    placeholder="Search itineraries by title or destination..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ paddingLeft: 0 }}
                  />
                </div>
              </div>

              <div className="col-md-4 text-end">
                <Link to="/create-itinerary" className="btn btn-success w-100">
                  ➕ Create Itinerary
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-3">
          <p style={{ color: 'var(--text-muted)' }}>
            Showing <strong style={{ color: 'var(--text-dark)' }}>{filteredItineraries.length}</strong> itineraries
          </p>
        </div>
        
        {filteredItineraries.length === 0 ? (
          <div className="text-center py-5">
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📋</div>
            <h3 className="mb-3" style={{ color: 'var(--text-dark)' }}>No itineraries found</h3>
            <p style={{ color: 'var(--text-muted)' }} className="mb-4">
              {itineraries.length === 0 
                ? "Create your first trip itinerary!" 
                : "Try adjusting your search term."}
            </p>
            <Link to="/create-itinerary" className="btn btn-primary btn-lg">
              ➕ Create Your First Itinerary
            </Link>
          </div>
        ) : (
          <div className="row g-4">
            {filteredItineraries.map((itinerary) => (
              <div key={itinerary._id} className="col-md-6 col-lg-4">
                <Link 
                  to={`/itineraries/${itinerary._id}`} 
                  className="text-decoration-none"
                  style={{ display: 'block', height: '100%' }}
                >
                  <div className="card h-100 border-0 shadow-sm itinerary-card-hover" style={{ 
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    cursor: 'pointer',
                    overflow: 'hidden',
                    background: 'var(--card-bg)'
                  }}>
                    {/* Image with Overlay Badge */}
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
                        className="itinerary-card-img"
                      />
                      {/* Days Badge */}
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
                      
                      {/* Info Grid */}
                      <div className="d-flex flex-column gap-2 mb-3">
                        <div className="d-flex align-items-center" style={{ 
                          color: 'var(--text-muted)',
                          fontSize: '0.9375rem'
                        }}>
                          <span style={{ 
                            marginRight: '0.75rem',
                            fontSize: '1.125rem',
                            width: '24px',
                            display: 'inline-block'
                          }}>📍</span>
                          <span style={{ flex: 1 }}>
                            {typeof itinerary.destination === 'string' 
                              ? itinerary.destination 
                              : `${itinerary.destination?.title || 'Destination'}`}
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
                              width: '24px',
                              display: 'inline-block'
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
                              width: '24px',
                              display: 'inline-block'
                            }}>�</span>
                            <span>{itinerary.travelers} {itinerary.travelers === 1 ? 'Traveler' : 'Travelers'}</span>
                          </div>
                        )}
                      </div>

                      {/* Bottom Action Bar */}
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

export default Itineraries;
