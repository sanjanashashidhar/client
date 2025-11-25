import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { destinationAPI } from '../services/api';
import './Chatbot.css';

const Chatbot = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { 
      text: "Hi! I'm your travel assistant. I can help you find the perfect destination! Would you like some recommendations?", 
      isBot: true 
    }
  ]);
  const [currentStep, setCurrentStep] = useState('welcome');
  const [userPreferences, setUserPreferences] = useState({
    hobbies: [],
    travelStyle: '',
    activities: [],
    budget: ''
  });
  const [destinations, setDestinations] = useState([]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Predefined options
  const options = {
    hobbies: [
      'Photography', 'Hiking', 'Beach Activities', 'Cultural Tours', 
      'Food & Cuisine', 'Adventure Sports', 'Wildlife', 'History',
      'Shopping', 'Nightlife', 'Art & Museums', 'Water Sports'
    ],
    travelStyle: [
      'Luxury', 'Budget Traveler', 'Backpacker', 'Family Trip',
      'Solo Adventure', 'Romantic Getaway', 'Group Tour', 'Eco-Tourism'
    ],
    activities: [
      'Trekking', 'Scuba Diving', 'Sightseeing', 'Beach Relaxation',
      'Mountain Climbing', 'City Tours', 'Safari', 'Camping',
      'Water Sports', 'Cultural Events', 'Food Tours', 'Shopping'
    ],
    budget: [
      '$500 - $1000', '$1000 - $2500', '$2500 - $5000', '$5000+'
    ]
  };

  const addMessage = (text, isBot = false) => {
    setMessages(prev => [...prev, { text, isBot, timestamp: new Date() }]);
  };

  const handleOptionClick = (category, value) => {
    // Add user's selection to messages
    addMessage(value, false);

    // Update preferences
    if (category === 'hobbies' || category === 'activities') {
      const current = userPreferences[category];
      if (current.includes(value)) {
        setUserPreferences(prev => ({
          ...prev,
          [category]: current.filter(item => item !== value)
        }));
      } else {
        setUserPreferences(prev => ({
          ...prev,
          [category]: [...current, value]
        }));
      }
    } else {
      setUserPreferences(prev => ({ ...prev, [category]: value }));
    }

    // Progress to next step
    setTimeout(() => {
      moveToNextStep(category);
    }, 500);
  };

  const moveToNextStep = async (currentCategory) => {
    switch (currentCategory) {
      case 'start':
        setCurrentStep('hobbies');
        addMessage("Great! Let's start by knowing your interests. What are your hobbies? (Select one or more)", true);
        break;
      
      case 'hobbies':
        if (userPreferences.hobbies.length > 0) {
          setCurrentStep('travelStyle');
          addMessage("Awesome choices! What's your preferred travel style?", true);
        }
        break;
      
      case 'travelStyle':
        setCurrentStep('activities');
        addMessage("Perfect! What activities would you like to do during your trip? (Select one or more)", true);
        break;
      
      case 'activities':
        if (userPreferences.activities.length > 0) {
          setCurrentStep('budget');
          addMessage("Almost done! What's your budget per person for this trip?", true);
        }
        break;
      
      case 'budget':
        setCurrentStep('loading');
        addMessage("Let me find the best destinations for you...", true);
        await fetchRecommendations();
        break;
      
      default:
        break;
    }
  };

  const fetchRecommendations = async () => {
    try {
      const response = await destinationAPI.getAll();
      const allDestinations = response.data || response;
      
      // Score destinations based on user preferences
      const scoredDestinations = allDestinations.map(dest => {
        let score = 0;
        
        // Match tags with hobbies and activities
        const allUserPrefs = [...userPreferences.hobbies, ...userPreferences.activities]
          .map(p => p.toLowerCase());
        
        dest.tags?.forEach(tag => {
          if (allUserPrefs.some(pref => 
            tag.toLowerCase().includes(pref.toLowerCase()) || 
            pref.toLowerCase().includes(tag.toLowerCase())
          )) {
            score += 2;
          }
        });

        // Bonus for matching travel style
        if (userPreferences.travelStyle) {
          const style = userPreferences.travelStyle.toLowerCase();
          if (style.includes('luxury') && dest.tags?.some(t => t.toLowerCase().includes('luxury'))) {
            score += 3;
          }
          if (style.includes('budget') && dest.tags?.some(t => t.toLowerCase().includes('budget'))) {
            score += 3;
          }
          if (style.includes('adventure') && dest.tags?.some(t => 
            ['adventure', 'hiking', 'trekking'].some(a => t.toLowerCase().includes(a))
          )) {
            score += 3;
          }
        }

        return { ...dest, score };
      });

      // Sort by score and get top 3
      const topDestinations = scoredDestinations
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);

      setDestinations(topDestinations);
      setCurrentStep('results');

      setTimeout(() => {
        if (topDestinations.length > 0) {
          addMessage(
            `Based on your preferences, here are my top ${topDestinations.length} recommendations:`,
            true
          );
        } else {
          addMessage(
            "I found some great destinations for you! Check them out below:",
            true
          );
        }
      }, 1000);

    } catch (error) {
      console.error('Error fetching destinations:', error);
      addMessage("Sorry, I encountered an error. Please try again later.", true);
      setCurrentStep('error');
    }
  };

  const resetChat = () => {
    setMessages([
      { 
        text: "Hi! I'm your travel assistant. I can help you find the perfect destination! Would you like some recommendations?", 
        isBot: true 
      }
    ]);
    setCurrentStep('welcome');
    setUserPreferences({
      hobbies: [],
      travelStyle: '',
      activities: [],
      budget: ''
    });
    setDestinations([]);
  };

  const handleDestinationClick = (destinationId) => {
    // Close chatbot
    setIsOpen(false);
    // Navigate to destination and scroll to top
    navigate(`/destinations/${destinationId}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderOptions = () => {
    switch (currentStep) {
      case 'welcome':
        return (
          <div className="chat-options">
            <button 
              className="chat-option-btn"
              onClick={() => handleOptionClick('start', "Yes, let's find my perfect destination!")}
            >
              Yes, let's find my perfect destination! 🌍
            </button>
          </div>
        );

      case 'hobbies':
        return (
          <div className="chat-options multi-select">
            {options.hobbies.map((hobby) => (
              <button
                key={hobby}
                className={`chat-option-btn ${userPreferences.hobbies.includes(hobby) ? 'selected' : ''}`}
                onClick={() => handleOptionClick('hobbies', hobby)}
              >
                {hobby}
              </button>
            ))}
            {userPreferences.hobbies.length > 0 && (
              <button
                className="chat-option-btn continue-btn"
                onClick={() => moveToNextStep('hobbies')}
              >
                Continue →
              </button>
            )}
          </div>
        );

      case 'travelStyle':
        return (
          <div className="chat-options">
            {options.travelStyle.map((style) => (
              <button
                key={style}
                className="chat-option-btn"
                onClick={() => handleOptionClick('travelStyle', style)}
              >
                {style}
              </button>
            ))}
          </div>
        );

      case 'activities':
        return (
          <div className="chat-options multi-select">
            {options.activities.map((activity) => (
              <button
                key={activity}
                className={`chat-option-btn ${userPreferences.activities.includes(activity) ? 'selected' : ''}`}
                onClick={() => handleOptionClick('activities', activity)}
              >
                {activity}
              </button>
            ))}
            {userPreferences.activities.length > 0 && (
              <button
                className="chat-option-btn continue-btn"
                onClick={() => moveToNextStep('activities')}
              >
                Continue →
              </button>
            )}
          </div>
        );

      case 'budget':
        return (
          <div className="chat-options">
            {options.budget.map((range) => (
              <button
                key={range}
                className="chat-option-btn"
                onClick={() => handleOptionClick('budget', range)}
              >
                {range}
              </button>
            ))}
          </div>
        );

      case 'results':
        return (
          <div className="chat-results">
            {destinations.map((dest, index) => (
              <div 
                key={dest._id} 
                className="result-card"
                onClick={() => handleDestinationClick(dest._id)}
                role="button"
                tabIndex={0}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    handleDestinationClick(dest._id);
                  }
                }}
              >
                <div className="result-number">{index + 1}</div>
                <div className="result-image">
                  <img 
                    src={dest.photos?.[0] || 'https://via.placeholder.com/300x200'} 
                    alt={dest.title}
                  />
                </div>
                <div className="result-content">
                  <h4>{dest.title}</h4>
                  <p className="result-location">📍 {dest.city}, {dest.country}</p>
                  <p className="result-summary">{dest.summary}</p>
                  <div className="result-tags">
                    {dest.tags?.slice(0, 3).map((tag, i) => (
                      <span key={i} className="result-tag">{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
            <button 
              className="chat-option-btn reset-btn"
              onClick={resetChat}
            >
              🔄 Start New Search
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      {/* Chat Toggle Button */}
      <button 
        className={`chatbot-toggle ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle chatbot"
      >
        {isOpen ? '✕' : '💬'}
      </button>

      {/* Chatbot Window */}
      {isOpen && (
        <div className="chatbot-container">
          <div className="chatbot-header">
            <div className="chatbot-header-content">
              <div className="bot-avatar">🤖</div>
              <div>
                <h3>Travel Assistant</h3>
                <p>Find your perfect destination</p>
              </div>
            </div>
            <button 
              className="chatbot-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close chatbot"
            >
              ✕
            </button>
          </div>

          <div className="chatbot-messages">
            {messages.map((message, index) => (
              <div 
                key={index}
                className={`message ${message.isBot ? 'bot-message' : 'user-message'}`}
              >
                {message.isBot && <div className="message-avatar">🤖</div>}
                <div className="message-bubble">
                  {message.text}
                </div>
              </div>
            ))}
            {currentStep === 'loading' && (
              <div className="message bot-message">
                <div className="message-avatar">🤖</div>
                <div className="message-bubble">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chatbot-options">
            {renderOptions()}
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;
