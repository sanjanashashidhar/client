import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { destinationAPI } from '../services/api';

const CreateDestination = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    title: '',
    city: '',
    country: '',
    continent: '',
    description: '',
    summary: '',
    bestTimeToVisit: '',
    averageRating: '',
    photos: '',
    attractions: '',
    localCuisine: '',
    travelTips: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.city.trim()) newErrors.city = 'City is required';
    if (!formData.country.trim()) newErrors.country = 'Country is required';
    if (!formData.continent.trim()) newErrors.continent = 'Continent is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.summary.trim()) newErrors.summary = 'Summary is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Process arrays from comma-separated strings
      const destinationData = {
        title: formData.title.trim(),
        city: formData.city.trim(),
        country: formData.country.trim(),
        continent: formData.continent.trim(),
        description: formData.description.trim(),
        summary: formData.summary.trim(),
        bestTimeToVisit: formData.bestTimeToVisit.trim(),
        averageRating: formData.averageRating ? parseFloat(formData.averageRating) : 0,
        photos: formData.photos ? formData.photos.split(',').map(p => p.trim()).filter(Boolean) : [],
        attractions: formData.attractions ? formData.attractions.split(',').map(a => a.trim()).filter(Boolean) : [],
        localCuisine: formData.localCuisine ? formData.localCuisine.split(',').map(c => c.trim()).filter(Boolean) : [],
        travelTips: formData.travelTips ? formData.travelTips.split(',').map(t => t.trim()).filter(Boolean) : []
      };

      await destinationAPI.create(destinationData);
      
      alert('Destination created successfully!');
      navigate('/admin');
    } catch (err) {
      console.error('Error creating destination:', err);
      alert(err.response?.data?.message || 'Failed to create destination');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: 'var(--light-bg)', minHeight: '100vh', paddingTop: '2rem', paddingBottom: '3rem' }}>
      <div className="container">
        <div className="mb-4">
          <div className="d-flex align-items-center gap-3 mb-2">
            <button 
              onClick={() => navigate('/admin')} 
              className="btn btn-outline-secondary"
            >
              ← Back
            </button>
            <h1 className="mb-0" style={{ color: 'var(--text-dark)', fontSize: '2rem', fontWeight: 'bold' }}>
              Create New Destination
            </h1>
          </div>
          <p className="text-muted">Add a new travel destination to the platform</p>
        </div>

        <div className="card border-0 shadow-sm">
          <div className="card-body p-4 p-md-5">
            <form onSubmit={handleSubmit}>
              <div className="row g-4">
                {/* Title */}
                <div className="col-md-6">
                  <label htmlFor="title" className="form-label fw-semibold">
                    Destination Title <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className={`form-control form-control-lg ${errors.title ? 'is-invalid' : ''}`}
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g., Beautiful Bali Paradise"
                  />
                  {errors.title && <div className="invalid-feedback">{errors.title}</div>}
                </div>

                {/* City */}
                <div className="col-md-6">
                  <label htmlFor="city" className="form-label fw-semibold">
                    City <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className={`form-control form-control-lg ${errors.city ? 'is-invalid' : ''}`}
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="e.g., Ubud"
                  />
                  {errors.city && <div className="invalid-feedback">{errors.city}</div>}
                </div>

                {/* Country */}
                <div className="col-md-6">
                  <label htmlFor="country" className="form-label fw-semibold">
                    Country <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className={`form-control form-control-lg ${errors.country ? 'is-invalid' : ''}`}
                    id="country"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    placeholder="e.g., Indonesia"
                  />
                  {errors.country && <div className="invalid-feedback">{errors.country}</div>}
                </div>

                {/* Continent */}
                <div className="col-md-6">
                  <label htmlFor="continent" className="form-label fw-semibold">
                    Continent <span className="text-danger">*</span>
                  </label>
                  <select
                    className={`form-select form-select-lg ${errors.continent ? 'is-invalid' : ''}`}
                    id="continent"
                    name="continent"
                    value={formData.continent}
                    onChange={handleChange}
                  >
                    <option value="">Select Continent</option>
                    <option value="Asia">Asia</option>
                    <option value="Europe">Europe</option>
                    <option value="North America">North America</option>
                    <option value="South America">South America</option>
                    <option value="Africa">Africa</option>
                    <option value="Oceania">Oceania</option>
                    <option value="Antarctica">Antarctica</option>
                  </select>
                  {errors.continent && <div className="invalid-feedback">{errors.continent}</div>}
                </div>

                {/* Summary */}
                <div className="col-12">
                  <label htmlFor="summary" className="form-label fw-semibold">
                    Summary <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className={`form-control form-control-lg ${errors.summary ? 'is-invalid' : ''}`}
                    id="summary"
                    name="summary"
                    value={formData.summary}
                    onChange={handleChange}
                    placeholder="A brief one-line summary of the destination"
                  />
                  {errors.summary && <div className="invalid-feedback">{errors.summary}</div>}
                </div>

                {/* Description */}
                <div className="col-12">
                  <label htmlFor="description" className="form-label fw-semibold">
                    Description <span className="text-danger">*</span>
                  </label>
                  <textarea
                    className={`form-control ${errors.description ? 'is-invalid' : ''}`}
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="5"
                    placeholder="Detailed description of the destination..."
                  ></textarea>
                  {errors.description && <div className="invalid-feedback">{errors.description}</div>}
                </div>

                {/* Best Time to Visit */}
                <div className="col-md-6">
                  <label htmlFor="bestTimeToVisit" className="form-label fw-semibold">
                    Best Time to Visit
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="bestTimeToVisit"
                    name="bestTimeToVisit"
                    value={formData.bestTimeToVisit}
                    onChange={handleChange}
                    placeholder="e.g., April to October"
                  />
                </div>

                {/* Average Rating */}
                <div className="col-md-6">
                  <label htmlFor="averageRating" className="form-label fw-semibold">
                    Average Rating (0-5)
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    id="averageRating"
                    name="averageRating"
                    value={formData.averageRating}
                    onChange={handleChange}
                    min="0"
                    max="5"
                    step="0.1"
                    placeholder="e.g., 4.5"
                  />
                </div>

                {/* Photos (comma-separated URLs) */}
                <div className="col-12">
                  <label htmlFor="photos" className="form-label fw-semibold">
                    Photo URLs (comma-separated)
                  </label>
                  <textarea
                    className="form-control"
                    id="photos"
                    name="photos"
                    value={formData.photos}
                    onChange={handleChange}
                    rows="2"
                    placeholder="https://example.com/photo1.jpg, https://example.com/photo2.jpg"
                  ></textarea>
                  <div className="form-text">Enter multiple photo URLs separated by commas</div>
                </div>

                {/* Attractions (comma-separated) */}
                <div className="col-md-6">
                  <label htmlFor="attractions" className="form-label fw-semibold">
                    Top Attractions (comma-separated)
                  </label>
                  <textarea
                    className="form-control"
                    id="attractions"
                    name="attractions"
                    value={formData.attractions}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Temple, Beach, Museum, etc."
                  ></textarea>
                  <div className="form-text">Separate attractions with commas</div>
                </div>

                {/* Local Cuisine (comma-separated) */}
                <div className="col-md-6">
                  <label htmlFor="localCuisine" className="form-label fw-semibold">
                    Local Cuisine (comma-separated)
                  </label>
                  <textarea
                    className="form-control"
                    id="localCuisine"
                    name="localCuisine"
                    value={formData.localCuisine}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Dish 1, Dish 2, Dish 3, etc."
                  ></textarea>
                  <div className="form-text">Separate dishes with commas</div>
                </div>

                {/* Travel Tips (comma-separated) */}
                <div className="col-12">
                  <label htmlFor="travelTips" className="form-label fw-semibold">
                    Travel Tips (comma-separated)
                  </label>
                  <textarea
                    className="form-control"
                    id="travelTips"
                    name="travelTips"
                    value={formData.travelTips}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Tip 1, Tip 2, Tip 3, etc."
                  ></textarea>
                  <div className="form-text">Separate tips with commas</div>
                </div>
              </div>

              <div className="d-flex gap-3 mt-5">
                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Creating...
                    </>
                  ) : (
                    '✓ Create Destination'
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/admin')}
                  className="btn btn-outline-secondary btn-lg"
                  disabled={loading}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateDestination;
