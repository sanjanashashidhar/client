import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { itineraryAPI, destinationAPI } from '../services/api';
import './Itinerary.css';

const CreateItinerary = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [destinations, setDestinations] = useState([]);
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    destination: '',
    startDate: '',
    endDate: '',
    budget: '',
    travelers: 1,
    notes: '',
    isPublic: false,
  });
  const [selectedActivities, setSelectedActivities] = useState([]);
  const [selectedAttractions, setSelectedAttractions] = useState([]);
  const [recommendations, setRecommendations] = useState({
    lodging: [],
    dining: [],
    activities: [],
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [loadingDestinations, setLoadingDestinations] = useState(true);

  useEffect(() => {
    fetchDestinations();
  }, []);

  useEffect(() => {
    // Check if destination was passed via navigation state
    if (location.state?.destination) {
      const destName = location.state.destination;
      // Try to find matching destination
      const matchedDest = destinations.find(d => 
        d.title === destName || 
        `${d.city}, ${d.country}` === destName ||
        d.city === destName
      );
      if (matchedDest) {
        setFormData(prev => ({ 
          ...prev, 
          destination: matchedDest._id,
          groupId: location.state.groupId || null
        }));
        setSelectedDestination(matchedDest);
      }
    }
  }, [location.state, destinations]);

  const fetchDestinations = async () => {
    try {
      const response = await destinationAPI.getAll();
      const destData = Array.isArray(response.data) ? response.data : [];
      setDestinations(destData);
    } catch (err) {
      console.error('Error fetching destinations:', err);
    } finally {
      setLoadingDestinations(false);
    }
  };

  const handleDestinationChange = (e) => {
    const destId = e.target.value;
    setFormData({ ...formData, destination: destId });
    
    const dest = destinations.find(d => d._id === destId);
    setSelectedDestination(dest);
    setSelectedActivities([]);
    setSelectedAttractions([]);
    
    // Generate recommendations for the selected destination
    if (dest) {
      generateRecommendations(dest);
    }
    
    if (errors.destination) {
      setErrors({ ...errors, destination: '' });
    }
  };

  const generateRecommendations = (dest) => {
    // Generate lodging recommendations based on destination
    const lodgingOptions = [
      {
        name: `${dest.city} Grand Hotel`,
        type: 'Hotel',
        rating: 4.5,
        priceRange: '$$$',
        amenities: ['WiFi', 'Pool', 'Breakfast', 'Spa'],
      },
      {
        name: `Budget Stay ${dest.city}`,
        type: 'Hostel',
        rating: 4.0,
        priceRange: '$',
        amenities: ['WiFi', 'Kitchen', 'Lounge'],
      },
      {
        name: `${dest.city} Luxury Resort`,
        type: 'Resort',
        rating: 5.0,
        priceRange: '$$$$',
        amenities: ['WiFi', 'Pool', 'Spa', 'Restaurant', 'Gym', 'Beach Access'],
      },
      {
        name: `Cozy ${dest.city} Inn`,
        type: 'Boutique',
        rating: 4.3,
        priceRange: '$$',
        amenities: ['WiFi', 'Breakfast', 'Parking'],
      },
    ];

    // Generate dining recommendations
    const diningOptions = [
      {
        name: `${dest.city} Traditional Kitchen`,
        cuisine: 'Local Cuisine',
        rating: 4.7,
        priceRange: '$$',
        mealType: ['Lunch', 'Dinner'],
      },
      {
        name: 'Sunrise Cafe',
        cuisine: 'Breakfast & Brunch',
        rating: 4.4,
        priceRange: '$',
        mealType: ['Breakfast'],
      },
      {
        name: 'The Fine Diner',
        cuisine: 'International',
        rating: 4.8,
        priceRange: '$$$',
        mealType: ['Dinner'],
      },
      {
        name: 'Street Food Market',
        cuisine: 'Street Food',
        rating: 4.6,
        priceRange: '$',
        mealType: ['Lunch', 'Dinner'],
      },
      {
        name: 'Rooftop Restaurant',
        cuisine: 'Multi-cuisine',
        rating: 4.5,
        priceRange: '$$',
        mealType: ['Lunch', 'Dinner'],
      },
    ];

    // Generate activity recommendations from destination's activities
    const activityOptions = dest.activities?.slice(0, 6).map(act => ({
      name: act.name || act,
      category: act.category || 'Sightseeing',
      duration: act.duration || '2-3 hours',
      priceRange: act.priceRange || '$$',
    })) || [];

    setRecommendations({
      lodging: lodgingOptions,
      dining: diningOptions,
      activities: activityOptions,
    });
  };

  const handleActivityToggle = (activity) => {
    setSelectedActivities(prev => {
      if (prev.includes(activity.name)) {
        return prev.filter(a => a !== activity.name);
      } else {
        return [...prev, activity.name];
      }
    });
  };

  const handleAttractionToggle = (attraction) => {
    setSelectedAttractions(prev => {
      if (prev.includes(attraction.name)) {
        return prev.filter(a => a !== attraction.name);
      } else {
        return [...prev, attraction.name];
      }
    });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.destination) newErrors.destination = 'Please select a destination';
    if (!formData.startDate) newErrors.startDate = 'Start date is required';
    if (!formData.endDate) newErrors.endDate = 'End date is required';
    
    if (formData.startDate && new Date(formData.startDate) < new Date().setHours(0, 0, 0, 0)) {
      newErrors.startDate = 'Start date cannot be in the past';
    }
    
    if (formData.startDate && formData.endDate && new Date(formData.startDate) >= new Date(formData.endDate)) {
      newErrors.endDate = 'End date must be after start date';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      // Build day plans from selected activities and attractions
      const allActivities = [...selectedAttractions, ...selectedActivities];
      const numberOfDays = Math.ceil((new Date(formData.endDate) - new Date(formData.startDate)) / (1000 * 60 * 60 * 24)) + 1;
      
      // Time slots for distributing activities throughout the day
      const timeSlots = [
        '9:00 AM', '10:30 AM', '12:00 PM', '2:00 PM', '4:00 PM', '6:00 PM'
      ];
      
      const dayPlans = Array.from({ length: numberOfDays }, (_, i) => {
        const dayActivities = allActivities.slice(i * 3, (i + 1) * 3); // 3 activities per day
        return {
          day: i + 1,
          title: `Day ${i + 1}`,
          activities: dayActivities.map((act, idx) => ({
            activity: act,
            time: timeSlots[idx % timeSlots.length],
            location: selectedDestination?.city || '',
            notes: ''
          }))
        };
      });

      const data = {
        title: formData.title,
        destination: formData.destination,
        startDate: formData.startDate,
        endDate: formData.endDate,
        budget: formData.budget ? parseFloat(formData.budget) : undefined,
        travelers: parseInt(formData.travelers) || 1,
        notes: formData.notes,
        dayPlans: dayPlans.filter(dp => dp.activities.length > 0),
        isPublic: formData.isPublic,
        recommendations: recommendations,
        group: formData.groupId || undefined,
      };

      console.log('Submitting itinerary data:', data);
      const response = await itineraryAPI.create(data);
      console.log('Itinerary created:', response.data);
      
      // Show success message and redirect
      if (formData.groupId) {
        alert('Group itinerary created successfully!');
        navigate(`/groups/${formData.groupId}`);
      } else {
        alert('Itinerary created successfully!');
        navigate('/itineraries');
      }
    } catch (err) {
      console.error('Error creating itinerary:', err);
      alert(err.response?.data?.message || 'Failed to create itinerary. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  return (
    <div style={{ background: 'var(--light-bg)', minHeight: '100vh', paddingBottom: '3rem' }}>
      {/* Hero Section */}
      <div style={{
        background: 'linear-gradient(135deg, var(--primary-color), var(--primary-hover))',
        padding: '3rem 0',
        marginBottom: '3rem',
        color: 'white',
        textAlign: 'center'
      }}>
        <div className="container">
          <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
            ✈️ Create Your Itinerary
          </h1>
          <p style={{ fontSize: '1.125rem', opacity: 0.95 }}>
            Plan your perfect trip with personalized activities
          </p>
        </div>
      </div>

      {/* Form Container */}
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-10">
            <div className="card border-0 shadow-sm" style={{ background: 'var(--card-bg)' }}>
              <div className="card-body p-4 p-md-5">
                <form onSubmit={handleSubmit}>
                  <div className="row g-4">
                    {/* Trip Title */}
                    <div className="col-md-6">
                      <label htmlFor="title" className="form-label fw-semibold" style={{ color: 'var(--text-dark)' }}>
                        Trip Title <span className="text-danger">*</span>
                      </label>
                      <input 
                        type="text"
                        className={`form-control form-control-lg ${errors.title ? 'is-invalid' : ''}`}
                        id="title"
                        name="title" 
                        value={formData.title} 
                        onChange={handleChange}
                        placeholder="e.g., My Taj Mahal Adventure"
                      />
                      {errors.title && <div className="invalid-feedback">{errors.title}</div>}
                    </div>

                    {/* Destination Dropdown */}
                    <div className="col-md-6">
                      <label htmlFor="destination" className="form-label fw-semibold" style={{ color: 'var(--text-dark)' }}>
                        Destination <span className="text-danger">*</span>
                      </label>
                      <select
                        className={`form-select form-select-lg ${errors.destination ? 'is-invalid' : ''}`}
                        id="destination"
                        name="destination"
                        value={formData.destination}
                        onChange={handleDestinationChange}
                        disabled={loadingDestinations}
                      >
                        <option value="">
                          {loadingDestinations ? 'Loading destinations...' : 'Select a destination'}
                        </option>
                        {destinations.map(dest => (
                          <option key={dest._id} value={dest._id}>
                            {dest.title} - {dest.city}, {dest.country}
                          </option>
                        ))}
                      </select>
                      {errors.destination && <div className="invalid-feedback">{errors.destination}</div>}
                    </div>

                    {/* Start Date */}
                    <div className="col-md-4">
                      <label htmlFor="startDate" className="form-label fw-semibold" style={{ color: 'var(--text-dark)' }}>
                        Start Date <span className="text-danger">*</span>
                      </label>
                      <input 
                        type="date" 
                        className={`form-control form-control-lg ${errors.startDate ? 'is-invalid' : ''}`}
                        id="startDate"
                        name="startDate" 
                        value={formData.startDate} 
                        onChange={handleChange}
                      />
                      {errors.startDate && <div className="invalid-feedback">{errors.startDate}</div>}
                    </div>

                    {/* End Date */}
                    <div className="col-md-4">
                      <label htmlFor="endDate" className="form-label fw-semibold" style={{ color: 'var(--text-dark)' }}>
                        End Date <span className="text-danger">*</span>
                      </label>
                      <input 
                        type="date" 
                        className={`form-control form-control-lg ${errors.endDate ? 'is-invalid' : ''}`}
                        id="endDate"
                        name="endDate" 
                        value={formData.endDate} 
                        onChange={handleChange}
                      />
                      {errors.endDate && <div className="invalid-feedback">{errors.endDate}</div>}
                    </div>

                    {/* Travelers */}
                    <div className="col-md-4">
                      <label htmlFor="travelers" className="form-label fw-semibold" style={{ color: 'var(--text-dark)' }}>
                        Number of Travelers
                      </label>
                      <input 
                        type="number"
                        className="form-control form-control-lg"
                        id="travelers"
                        name="travelers" 
                        min="1"
                        value={formData.travelers} 
                        onChange={handleChange}
                      />
                    </div>

                    {/* Budget */}
                    <div className="col-md-6">
                      <label htmlFor="budget" className="form-label fw-semibold" style={{ color: 'var(--text-dark)' }}>
                        Budget (Optional)
                      </label>
                      <input 
                        type="number"
                        className="form-control form-control-lg"
                        id="budget"
                        name="budget" 
                        placeholder="Enter your budget"
                        value={formData.budget} 
                        onChange={handleChange}
                      />
                    </div>

                    {/* Notes */}
                    <div className="col-md-6">
                      <label htmlFor="notes" className="form-label fw-semibold" style={{ color: 'var(--text-dark)' }}>
                        Notes (Optional)
                      </label>
                      <textarea
                        className="form-control"
                        id="notes"
                        name="notes"
                        rows="3"
                        placeholder="Add any special notes or preferences"
                        value={formData.notes}
                        onChange={handleChange}
                      />
                    </div>

                    {/* Activities & Attractions Selection */}
                    {selectedDestination && (
                      <>
                        {/* Attractions */}
                        {selectedDestination.attractions && selectedDestination.attractions.length > 0 && (
                          <div className="col-12">
                            <hr className="my-4" />
                            <h4 className="mb-3" style={{ color: 'var(--text-dark)' }}>
                              🏛️ Select Attractions to Visit
                            </h4>
                            <div className="row g-3">
                              {selectedDestination.attractions.map((attraction, index) => (
                                <div key={index} className="col-md-6">
                                  <div 
                                    className={`card h-100 ${selectedAttractions.includes(attraction.name) ? 'border-primary' : 'border'}`}
                                    style={{ 
                                      cursor: 'pointer',
                                      background: selectedAttractions.includes(attraction.name) ? 'var(--primary-color)' : 'var(--light-bg)',
                                      color: selectedAttractions.includes(attraction.name) ? 'white' : 'var(--text-dark)',
                                      transition: 'all 0.3s ease'
                                    }}
                                    onClick={() => handleAttractionToggle(attraction)}
                                  >
                                    <div className="card-body">
                                      <div className="form-check">
                                        <input 
                                          className="form-check-input" 
                                          type="checkbox" 
                                          checked={selectedAttractions.includes(attraction.name)}
                                          onChange={() => {}}
                                        />
                                        <label className="form-check-label fw-semibold">
                                          {attraction.name || attraction}
                                        </label>
                                      </div>
                                      {attraction.description && (
                                        <p className="mb-0 mt-2" style={{ 
                                          fontSize: '0.9rem',
                                          opacity: selectedAttractions.includes(attraction.name) ? 0.95 : 0.7
                                        }}>
                                          {attraction.description}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Activities */}
                        {selectedDestination.activities && selectedDestination.activities.length > 0 && (
                          <div className="col-12">
                            <h4 className="mb-3 mt-3" style={{ color: 'var(--text-dark)' }}>
                              🎯 Select Activities & Experiences
                            </h4>
                            <div className="row g-3">
                              {selectedDestination.activities.map((activity, index) => (
                                <div key={index} className="col-md-6">
                                  <div 
                                    className={`card h-100 ${selectedActivities.includes(activity.name) ? 'border-primary' : 'border'}`}
                                    style={{ 
                                      cursor: 'pointer',
                                      background: selectedActivities.includes(activity.name) ? 'var(--primary-color)' : 'var(--light-bg)',
                                      color: selectedActivities.includes(activity.name) ? 'white' : 'var(--text-dark)',
                                      transition: 'all 0.3s ease'
                                    }}
                                    onClick={() => handleActivityToggle(activity)}
                                  >
                                    <div className="card-body">
                                      <div className="form-check">
                                        <input 
                                          className="form-check-input" 
                                          type="checkbox" 
                                          checked={selectedActivities.includes(activity.name)}
                                          onChange={() => {}}
                                        />
                                        <label className="form-check-label fw-semibold">
                                          {activity.name || activity}
                                        </label>
                                      </div>
                                      {activity.type && (
                                        <span className="badge bg-info mt-2">{activity.type}</span>
                                      )}
                                      {activity.description && (
                                        <p className="mb-0 mt-2" style={{ 
                                          fontSize: '0.9rem',
                                          opacity: selectedActivities.includes(activity.name) ? 0.95 : 0.7
                                        }}>
                                          {activity.description}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {/* Recommendations Section */}
                    {selectedDestination && recommendations.lodging.length > 0 && (
                      <div className="col-12">
                        <hr className="my-4" />
                        <h3 className="mb-4" style={{ color: 'var(--text-dark)' }}>
                          💡 Recommendations for Your Trip
                        </h3>

                        {/* Lodging Recommendations */}
                        <h5 className="mb-3" style={{ color: 'var(--text-dark)' }}>
                          🏨 Lodging Options
                        </h5>
                        <div className="row g-3 mb-4">
                          {recommendations.lodging.map((lodging, index) => (
                            <div key={index} className="col-md-6">
                              <div className="card h-100">
                                <div className="card-body">
                                  <h6 className="card-title">{lodging.name}</h6>
                                  <div className="d-flex align-items-center mb-2">
                                    <span className="badge bg-secondary me-2">{lodging.type}</span>
                                    <span className="badge bg-warning text-dark me-2">⭐ {lodging.rating}</span>
                                    <span className="badge bg-success">{lodging.priceRange}</span>
                                  </div>
                                  <p className="mb-1 small">
                                    <strong>Amenities:</strong> {lodging.amenities.join(', ')}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Dining Recommendations */}
                        <h5 className="mb-3" style={{ color: 'var(--text-dark)' }}>
                          🍽️ Dining Options
                        </h5>
                        <div className="row g-3 mb-4">
                          {recommendations.dining.map((dining, index) => (
                            <div key={index} className="col-md-6">
                              <div className="card h-100">
                                <div className="card-body">
                                  <h6 className="card-title">{dining.name}</h6>
                                  <div className="d-flex align-items-center mb-2">
                                    <span className="badge bg-info me-2">{dining.cuisine}</span>
                                    <span className="badge bg-warning text-dark me-2">⭐ {dining.rating}</span>
                                    <span className="badge bg-success">{dining.priceRange}</span>
                                  </div>
                                  <p className="mb-0 small">
                                    <strong>Best for:</strong> {dining.mealType.join(', ')}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Activity Recommendations */}
                        {recommendations.activities.length > 0 && (
                          <>
                            <h5 className="mb-3" style={{ color: 'var(--text-dark)' }}>
                              🎯 Recommended Activities
                            </h5>
                            <div className="row g-3 mb-4">
                              {recommendations.activities.map((activity, index) => (
                                <div key={index} className="col-md-4">
                                  <div className="card h-100">
                                    <div className="card-body">
                                      <h6 className="card-title">{activity.name}</h6>
                                      <div className="d-flex align-items-center">
                                        <span className="badge bg-primary me-2">{activity.category}</span>
                                        <span className="badge bg-secondary me-2">{activity.duration}</span>
                                        <span className="badge bg-success">{activity.priceRange}</span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    )}

                    {/* Public/Private Toggle */}
                    <div className="col-12">
                      <hr className="my-4" />
                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="isPublic"
                          name="isPublic"
                          checked={formData.isPublic}
                          onChange={(e) => setFormData({ ...formData, isPublic: e.target.checked })}
                        />
                        <label className="form-check-label" htmlFor="isPublic">
                          <strong>Make this itinerary public</strong>
                          <p className="text-muted small mb-0">
                            {formData.isPublic 
                              ? '✅ This itinerary will be visible to everyone and you can share it via link' 
                              : '🔒 This itinerary will be private and only visible to you'}
                          </p>
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="d-grid gap-2 mt-5">
                    <button 
                      type="submit" 
                      className="btn btn-primary btn-lg" 
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Creating Your Itinerary...
                        </>
                      ) : (
                        <>📋 Create Itinerary</>
                      )}
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-outline-secondary"
                      onClick={() => navigate('/itineraries')}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateItinerary;
