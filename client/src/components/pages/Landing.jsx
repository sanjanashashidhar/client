import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import TopLocations from './TopLocations';
import PhotoCollage from './PhotoCollage';
import './Landing.css';

const Landing = () => {
  const { isAuthenticated } = useAuth();
  
  // Carousel state
  const [currentSlide, setCurrentSlide] = useState(0);
  
  // Top destination images for carousel
  const carouselImages = [
    {
      url: 'http://localhost:5000/assets/images/destinations/bali-1.jpg',
      location: 'Bali, Indonesia',
      description: 'Tropical paradise with stunning beaches'
    },
    {
      url: 'http://localhost:5000/assets/images/destinations/paris-1.jpg',
      location: 'Paris, France',
      description: 'The city of lights and romance'
    },
    {
      url: 'http://localhost:5000/assets/images/destinations/tokyo-1.jpg',
      location: 'Tokyo, Japan',
      description: 'Modern metropolis meets ancient culture'
    },
    {
      url: 'http://localhost:5000/assets/images/destinations/santorini-1.jpg',
      location: 'Santorini, Greece',
      description: 'Iconic white buildings and blue domes'
    },
    {
      url: 'http://localhost:5000/assets/images/destinations/iceland-1.jpg',
      location: 'Iceland',
      description: 'Land of fire and ice'
    },
    {
      url: 'http://localhost:5000/assets/images/destinations/dubai-1.jpg',
      location: 'Dubai, UAE',
      description: 'Luxury and innovation in the desert'
    },
    {
      url: 'http://localhost:5000/assets/images/destinations/newzealand-1.jpg',
      location: 'New Zealand',
      description: 'Breathtaking landscapes and adventure'
    },
    {
      url: 'http://localhost:5000/assets/images/destinations/switzerland-1.jpg',
      location: 'Switzerland',
      description: 'Alpine beauty and pristine lakes'
    }
  ];
  
  // Auto-advance carousel
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselImages.length);
    }, 4000); // Change slide every 4 seconds
    
    return () => clearInterval(timer);
  }, [carouselImages.length]);
  
  const goToSlide = (index) => {
    setCurrentSlide(index);
  };
  
  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % carouselImages.length);
  };
  
  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + carouselImages.length) % carouselImages.length);
  };

  return (
    <div className="landing-page">
      {/* Hero Section with Photo Collage Background */}
      <section className="hero-video-section">
        <div className="video-background">
          <PhotoCollage />
          <div className="video-overlay"></div>
        </div>
        
        <div className="hero-content-wrapper">
          <div className="container">
            <div className="hero-text-content">
              <h1 className="hero-main-title">
                Explore the World with <span className="brand-highlight">Traveltrove</span>
              </h1>
              <p className="hero-subtitle">
                Discover breathtaking destinations • Create unforgettable memories • Connect with fellow travelers
              </p>
              <div className="hero-cta-buttons">
                {!isAuthenticated ? (
                  <>
                    <Link to="/register" className="btn btn-hero-primary">
                      Start Your Journey
                    </Link>
                    <Link to="/destinations" className="btn btn-hero-secondary">
                      Explore Destinations
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/destinations" className="btn btn-hero-primary">
                      Explore Destinations
                    </Link>
                    <Link to="/create-itinerary" className="btn btn-hero-secondary">
                      Plan Your Trip
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
          
          {/* Scroll indicator */}
          <div className="scroll-indicator">
            <span>Scroll to Explore</span>
            <div className="scroll-arrow">↓</div>
          </div>
        </div>
      </section>

      {/* Top Locations Component */}
      <TopLocations />

      {/* Animated Background Layers */}
      <div className="background-layers">
        <div className="mist-layer mist-1"></div>
        <div className="mist-layer mist-2"></div>
        <div className="mist-layer mist-3"></div>
      </div>

      <section className="hero" style={{ display: 'none' }}>
        {/* Keep old hero for reference, but hide it */}
        <div className="hero-overlay"></div>
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">
              Explore the World with <span className="gradient-text">Traveltrove</span>
            </h1>
            
            {/* Image Carousel */}
            <div className="carousel-container">
              <div className="carousel-wrapper">
                {carouselImages.map((image, index) => (
                  <div
                    key={index}
                    className={`carousel-slide ${index === currentSlide ? 'active' : ''}`}
                  >
                    <img src={image.url} alt={image.location} />
                    <div className="carousel-caption">
                      <h3>{image.location}</h3>
                      <p>{image.description}</p>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Navigation Arrows */}
              <button className="carousel-btn prev" onClick={prevSlide} aria-label="Previous slide">
                ‹
              </button>
              <button className="carousel-btn next" onClick={nextSlide} aria-label="Next slide">
                ›
              </button>
              
              {/* Dots Indicator */}
              <div className="carousel-dots">
                {carouselImages.map((_, index) => (
                  <button
                    key={index}
                    className={`carousel-dot ${index === currentSlide ? 'active' : ''}`}
                    onClick={() => goToSlide(index)}
                    aria-label={`Go to slide ${index + 1}`}
                  />
                ))}
              </div>
            </div>
            
            <h2 className="top-locations-title">Top Locations</h2>
            
            <p className="hero-subtitle">
              Your ultimate destination for curated travel guides, personalized itineraries,
              and connecting with fellow adventurers worldwide.
            </p>
            <div className="hero-actions">
              {isAuthenticated ? (
                <>
                  <Link to="/destinations" className="btn btn-primary btn-lg glass-effect">
                    Explore Destinations
                  </Link>
                  <Link to="/itineraries" className="btn btn-outline btn-lg glass-effect">
                    Browse Itineraries
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary btn-lg glass-effect">
                    Get Started
                  </Link>
                  <Link to="/destinations" className="btn btn-outline btn-lg glass-effect">
                    Explore Destinations
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
        
        {/* Floating Elements */}
        <div className="floating-elements">
          <div className="floating-element" style={{ top: '20%', left: '10%', animationDelay: '0s' }}>🌴</div>
          <div className="floating-element" style={{ top: '60%', right: '15%', animationDelay: '2s' }}>🏔️</div>
          <div className="floating-element" style={{ top: '40%', left: '80%', animationDelay: '4s' }}>🌊</div>
          <div className="floating-element" style={{ bottom: '30%', left: '20%', animationDelay: '1.5s' }}>☁️</div>
          <div className="floating-element" style={{ top: '70%', right: '30%', animationDelay: '3s' }}>🌿</div>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <h2 className="section-title">Why Choose Traveltrove?</h2>
          <div className="features-grid">
            <div className="feature-card glass-card">
              <div className="feature-icon">🗺️</div>
              <h3>Curated Destinations</h3>
              <p>
                Discover handpicked destination guides created by travel experts with
                insider tips and recommendations.
              </p>
            </div>
            <div className="feature-card glass-card">
              <div className="feature-icon">📅</div>
              <h3>Custom Itineraries</h3>
              <p>
                Create and customize trip itineraries tailored to your preferences, budget,
                and travel style.
              </p>
            </div>
            <div className="feature-card glass-card">
              <div className="feature-icon">⭐</div>
              <h3>Traveler Reviews</h3>
              <p>
                Read authentic reviews and ratings from fellow travelers to make informed
                decisions.
              </p>
            </div>
            <div className="feature-card glass-card">
              <div className="feature-icon">👥</div>
              <h3>Travel Communities</h3>
              <p>
                Join travel groups, share experiences, and connect with like-minded
                adventurers.
              </p>
            </div>
            <div className="feature-card glass-card">
              <div className="feature-icon">💡</div>
              <h3>Smart Recommendations</h3>
              <p>
                Get personalized destination and activity recommendations based on your
                interests.
              </p>
            </div>
            <div className="feature-card glass-card">
              <div className="feature-icon">🔖</div>
              <h3>Save Favorites</h3>
              <p>
                Bookmark your favorite destinations and itineraries to access them anytime,
                anywhere.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container">
          <div className="cta-content-enhanced">
            <span className="cta-badge">🌟 Join Our Community</span>
            <h2 className="cta-title">Ready to Start Your Adventure?</h2>
            <p className="cta-description">
              Join thousands of travelers exploring the world with Traveltrove. 
              Get personalized recommendations, connect with fellow adventurers, 
              and create memories that last a lifetime.
            </p>
            <div className="cta-stats">
              <div className="stat-item">
                <div className="stat-number">10K+</div>
                <div className="stat-label">Active Travelers</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">500+</div>
                <div className="stat-label">Destinations</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">50K+</div>
                <div className="stat-label">Trip Plans</div>
              </div>
            </div>
            {!isAuthenticated && (
              <Link to="/register" className="btn btn-cta-primary">
                Create Free Account →
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
