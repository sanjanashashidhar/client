import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { destinationAPI, favoriteAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Destinations.css';

const Destinations = () => {
  const [allDestinations, setAllDestinations] = useState([]); // Store all destinations
  const [filteredDestinations, setFilteredDestinations] = useState([]); // Displayed destinations
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [likedDestinations, setLikedDestinations] = useState(new Set());
  const { isAuthenticated, user } = useAuth();
  const [filters, setFilters] = useState({
    continent: '',
    sort: 'rating',
  });

  useEffect(() => {
    fetchDestinations();
    if (isAuthenticated) {
      fetchFavorites();
    }
  }, [filters, isAuthenticated]);

  // Real-time search filtering - triggers on every keystroke
  useEffect(() => {
    filterDestinations();
  }, [searchQuery, allDestinations]);

  const fetchFavorites = async () => {
    try {
      const response = await favoriteAPI.getAll();
      const favorites = response.data.favorites || [];
      const favoriteIds = new Set(favorites.map(fav => fav._id));
      setLikedDestinations(favoriteIds);
    } catch (err) {
      console.error('Error fetching favorites:', err);
    }
  };

  const fetchDestinations = async () => {
    try {
      setLoading(true);
      console.log('Fetching destinations...');
      const response = await destinationAPI.getAll(filters);
      console.log('API Response:', response);
      console.log('Response data:', response.data);
      
      // Backend returns array directly, not wrapped in an object
      const destinations = Array.isArray(response.data) ? response.data : [];
      console.log('Parsed destinations:', destinations);
      
      setAllDestinations(destinations);
      setError('');
    } catch (err) {
      console.error('Error fetching destinations:', err);
      console.error('Error response:', err.response);
      setError(err.response?.data?.message || 'Failed to load destinations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Dynamic filtering function - runs on each keystroke
  const filterDestinations = () => {
    if (!searchQuery.trim()) {
      // If search is empty, show all destinations
      setFilteredDestinations(allDestinations);
      return;
    }

    const query = searchQuery.toLowerCase().trim();
    
    // Filter destinations based on multiple fields
    const filtered = allDestinations.filter((destination) => {
      // Search in title
      const titleMatch = destination.title?.toLowerCase().includes(query);
      
      // Search in location fields (city, country, continent)
      const cityMatch = destination.city?.toLowerCase().includes(query);
      const countryMatch = destination.country?.toLowerCase().includes(query);
      const continentMatch = destination.continent?.toLowerCase().includes(query);
      
      // Search in summary and description
      const summaryMatch = destination.summary?.toLowerCase().includes(query);
      const descriptionMatch = destination.description?.toLowerCase().includes(query);
      
      // Search in tags
      const tagsMatch = destination.tags?.some((tag) => 
        tag.toLowerCase().includes(query)
      );

      // Return true if any field matches
      return (
        titleMatch ||
        cityMatch ||
        countryMatch ||
        continentMatch ||
        summaryMatch ||
        descriptionMatch ||
        tagsMatch
      );
    });

    setFilteredDestinations(filtered);
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    // Filtering happens automatically via useEffect
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    // This will trigger useEffect and show all destinations again
  };

  const handleLikeClick = async (e, destinationId) => {
    e.preventDefault(); // Prevent navigation to detail page
    e.stopPropagation();

    if (!isAuthenticated) {
      alert('Please login to add favorites');
      return;
    }

    try {
      const isLiked = likedDestinations.has(destinationId);
      
      if (isLiked) {
        await favoriteAPI.remove(destinationId);
        setLikedDestinations(prev => {
          const newSet = new Set(prev);
          newSet.delete(destinationId);
          return newSet;
        });
      } else {
        await favoriteAPI.add(destinationId);
        setLikedDestinations(prev => new Set(prev).add(destinationId));
      }
    } catch (err) {
      console.error('Error toggling favorite:', err);
      alert(err.response?.data?.message || 'Failed to update favorites');
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  if (loading && allDestinations.length === 0) {
    return (
      <div className="container">
        <div className="flex-center" style={{ minHeight: '400px' }}>
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="destinations-page" style={{ background: 'var(--light-bg)', minHeight: '100vh', paddingBottom: '3rem' }}>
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
            Discover Destinations
          </h1>
          <p style={{ fontSize: '1.25rem', opacity: 0.95 }}>
            Explore curated travel guides from around the world
          </p>
        </div>
      </div>

      <div className="container">

        <div className="search-section">
          <div className="search-form">
            <div className="search-input-wrapper">
              <input
                type="text"
                placeholder="Search destinations by name, location, or tags..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="search-input"
                aria-label="Search destinations"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="btn-clear"
                  aria-label="Clear search"
                  title="Clear search"
                >
                  ✕
                </button>
              )}
              <span className="search-icon">🔍</span>
            </div>
            {searchQuery && (
              <div className="search-results-info">
                Found {filteredDestinations.length} destination{filteredDestinations.length !== 1 ? 's' : ''} 
                matching "{searchQuery}"
              </div>
            )}
          </div>

          <div className="filters">
            <select
              name="continent"
              value={filters.continent}
              onChange={handleFilterChange}
              className="filter-select"
              aria-label="Filter by continent"
            >
              <option value="">All Continents</option>
              <option value="Asia">Asia</option>
              <option value="Europe">Europe</option>
              <option value="Africa">Africa</option>
              <option value="North America">North America</option>
              <option value="South America">South America</option>
              <option value="Oceania">Oceania</option>
            </select>

            <select
              name="sort"
              value={filters.sort}
              onChange={handleFilterChange}
              className="filter-select"
              aria-label="Sort destinations"
            >
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest First</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {filteredDestinations.length === 0 && !loading ? (
          <div className="no-results">
            <p>
              {searchQuery 
                ? `No destinations found matching "${searchQuery}". Try different search terms.`
                : 'No destinations found. Try different filters.'
              }
            </p>
            {searchQuery && (
              <button onClick={handleClearSearch} className="btn btn-secondary">
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <div className="destinations-grid">
            {filteredDestinations.map((destination) => (
              <Link
                to={`/destinations/${destination._id}`}
                key={destination._id}
                className="destination-card"
              >
                <div className="destination-image">
                  {destination.photos && destination.photos.length > 0 ? (
                    <img
                      src={destination.photos[0]}
                      alt={destination.title}
                      loading="lazy"
                    />
                  ) : (
                    <div className="placeholder-image">📍</div>
                  )}
                  {destination.averageRating > 0 && (
                    <div className="rating-badge">
                      ⭐ {destination.averageRating.toFixed(1)}
                    </div>
                  )}
                  {/* Like Button */}
                  <button
                    className={`like-button ${likedDestinations.has(destination._id) ? 'liked' : ''}`}
                    onClick={(e) => handleLikeClick(e, destination._id)}
                    aria-label={likedDestinations.has(destination._id) ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    <svg 
                      width="24" 
                      height="24" 
                      viewBox="0 0 24 24" 
                      fill={likedDestinations.has(destination._id) ? '#FF6B35' : 'none'}
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                    </svg>
                  </button>
                </div>
                <div className="destination-content">
                  <h3>{destination.title}</h3>
                  <p className="location">
                    📍 {destination.city && `${destination.city}, `}
                    {destination.country}
                  </p>
                  <p className="summary">{destination.summary}</p>
                  <div className="tags">
                    {destination.tags?.slice(0, 3).map((tag, index) => (
                      <span key={index} className="tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Destinations;
