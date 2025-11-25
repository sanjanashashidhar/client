import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { groupAPI } from '../services/api';
import './Groups.css';

const GroupDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(false);
  const [joining, setJoining] = useState(false);
  
  // Chat state
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);

  useEffect(() => {
    fetchGroup();
  }, [id]);

  const fetchGroup = async () => {
    setLoading(true);
    try {
      const response = await groupAPI.getById(id);
      setGroup(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinGroup = async () => {
    if (!user) {
      alert('Please login to join groups');
      return;
    }

    setJoining(true);
    try {
      await groupAPI.join(id);
      alert('Successfully joined the group!');
      fetchGroup(); // Refresh group data
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to join group');
    } finally {
      setJoining(false);
    }
  };

  // Fetch messages for group chat
  const fetchMessages = async () => {
    if (!user) return;
    
    try {
      const response = await groupAPI.getMessages(id);
      const previousLength = messages.length;
      setMessages(response.data);
      // Only auto-scroll if new messages were added (not on initial load)
      if (previousLength > 0 && response.data.length > previousLength) {
        setTimeout(() => scrollToBottom(), 100);
      }
    } catch (err) {
      console.error('Failed to fetch messages:', err);
    }
  };

  // Send a new message
  const sendMessage = async () => {
    if (!newMessage.trim() || sendingMessage) return;

    setSendingMessage(true);
    try {
      await groupAPI.sendMessage(id, { text: newMessage.trim() });
      setNewMessage('');
      await fetchMessages(); // Refresh messages
      // Scroll to bottom after sending a message
      setTimeout(() => scrollToBottom(), 100);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to send message');
    } finally {
      setSendingMessage(false);
    }
  };

  // Handle Enter key press in chat input
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Format message timestamp
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      });
    } else if (diffInHours < 48) {
      return 'Yesterday ' + date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      });
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    }
  };

  // Fetch messages when component mounts and user is a member
  useEffect(() => {
    if (group && user) {
      const isMember = group.currentMembers?.some(member => {
        const memberId = member.user?._id || member._id || member;
        return memberId === user._id || memberId.toString() === user._id.toString();
      });
      
      if (isMember) {
        fetchMessages();
        // Poll for new messages every 3 seconds
        const interval = setInterval(fetchMessages, 3000);
        return () => clearInterval(interval);
      }
    }
  }, [group, user, id]);

  if (loading) {
    return (
      <div className="container">
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="container">
        <div className="no-groups">
          <div className="no-groups-icon">👥</div>
          <h3>Group Not Found</h3>
          <p>The group you're looking for doesn't exist.</p>
          <Link to="/groups" className="btn btn-primary">
            Back to Groups
          </Link>
        </div>
      </div>
    );
  }

  const isMember = user && group.currentMembers?.some(member => {
    const memberId = member.user?._id || member._id || member;
    return memberId === user._id || memberId.toString() === user._id.toString();
  });
  const isFull = group.currentMembers?.length >= group.maxMembers;

  return (
    <div className="container group-detail-page">
      <div className="group-detail-card">
        <div className="group-detail-header">
          <div style={{ flex: 1 }}>
            <h1 className="group-detail-title">{group.name}</h1>
            <div className="group-detail-meta">
              <span className="group-destination">
                📍 {group.destination?.title || group.destination?.city || 'Destination'}
              </span>
              <span className={`group-privacy ${group.privacy}`}>
                {group.privacy === 'private' ? '🔒' : '🌐'} {group.privacy}
              </span>
              <span className={`group-status ${group.status}`}>
                {group.status}
              </span>
            </div>
          </div>
          <Link to="/groups" className="btn btn-outline">
            ← Back
          </Link>
        </div>

        {group.description && (
          <div style={{ marginBottom: '1.5rem' }}>
            <h3 className="section-heading" style={{ fontSize: '1.25rem' }}>About</h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.7' }}>
              {group.description}
            </p>
          </div>
        )}

        <div className="summary-grid" style={{ marginBottom: '1.5rem' }}>
          <p>
            <strong>Max Members</strong>
            {group.maxMembers}
          </p>
          <p>
            <strong>Current Members</strong>
            {group.currentMembers?.length || 0}
          </p>
          <p>
            <strong>Created</strong>
            {new Date(group.createdAt).toLocaleDateString()}
          </p>
        </div>

        {!isMember && !isFull && group.privacy === 'public' && (
          <div className="card bg-light border-0 p-4 mb-4">
            <h3 className="mb-3 fw-semibold" style={{ fontSize: '1.125rem' }}>
              Join this group
            </h3>
            <p className="text-muted mb-3">
              Connect with fellow travelers going to {group.destination?.title || group.destination?.city || 'this destination'}
            </p>
            <div className="d-grid">
              <button 
                className="btn btn-primary btn-lg"
                onClick={handleJoinGroup}
                disabled={joining}
              >
                {joining ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Joining...
                  </>
                ) : 'Join Group'}
              </button>
            </div>
          </div>
        )}

        {!isMember && group.privacy === 'private' && (
          <div className="alert alert-warning d-flex align-items-center mb-4" role="alert">
            <svg className="bi flex-shrink-0 me-2" width="24" height="24" role="img" aria-label="Warning:">
              <use xlinkHref="#exclamation-triangle-fill"/>
            </svg>
            <div>
              <strong>🔒 Private Group</strong>
              <p className="mb-0 mt-1">
                This is a private group. You need an invite link from the group creator to join.
              </p>
            </div>
          </div>
        )}

        {isMember && (
          <div className="alert alert-success d-flex align-items-center mb-4" role="alert">
            <svg className="bi flex-shrink-0 me-2" width="24" height="24" role="img" aria-label="Success:">
              <use xlinkHref="#check-circle-fill"/>
            </svg>
            <div>You are a member of this group</div>
          </div>
        )}

        {/* Create Itinerary Button for Members */}
        {isMember && (
          <div className="card bg-light border-0 p-4 mb-4">
            <h3 className="mb-3 fw-semibold" style={{ fontSize: '1.125rem' }}>
              📋 Plan Your Trip
            </h3>
            <p className="text-muted mb-3">
              Create a detailed itinerary for this group's trip to {group.destination?.title || group.destination?.city}
            </p>
            <div className="d-grid">
              <button 
                className="btn btn-primary btn-lg"
                onClick={() => navigate('/create-itinerary', { 
                  state: { 
                    destination: group.destination?.title || group.destination?.city,
                    groupId: group._id 
                  } 
                })}
              >
                ✨ Create Group Itinerary
              </button>
            </div>
          </div>
        )}

        {isFull && !isMember && (
          <div className="alert alert-warning d-flex align-items-center mb-4" role="alert">
            <svg className="bi flex-shrink-0 me-2" width="24" height="24" role="img" aria-label="Warning:">
              <use xlinkHref="#exclamation-triangle-fill"/>
            </svg>
            <div>This group is currently full</div>
          </div>
        )}

        {/* Invite Link - Only visible to members of private groups */}
        {isMember && group.inviteLink && group.privacy === 'private' && (
          <div className="mb-4" style={{
            backgroundColor: '#f8f9fa',
            border: '2px solid #007bff',
            borderRadius: '8px',
            padding: '20px'
          }}>
            <h3 className="section-heading mb-2" style={{ 
              fontSize: '1.25rem',
              color: '#007bff',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              🔗 Private Group Invite Link
            </h3>
            <p className="mb-3" style={{ fontSize: '0.95rem', color: '#6c757d' }}>
              <strong>How to invite others:</strong> Copy this link and share it via email, WhatsApp, 
              SMS, or any messaging app. Anyone with this link can join this private group.
            </p>
            <div className="input-group mb-2">
              <input 
                type="text" 
                className="form-control" 
                style={{ 
                  backgroundColor: 'white',
                  fontSize: '0.9rem',
                  fontFamily: 'monospace'
                }}
                value={`${window.location.origin}/groups/join/${group.inviteLink}`} 
                readOnly 
              />
              <button 
                className="btn btn-primary" 
                type="button"
                style={{ minWidth: '100px' }}
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/groups/join/${group.inviteLink}`);
                  alert('✅ Invite link copied to clipboard! You can now paste and share it.');
                }}
              >
                📋 Copy Link
              </button>
            </div>
            <small className="text-muted" style={{ display: 'block', marginTop: '8px' }}>
              💡 <strong>Tip:</strong> This link never expires. Keep it safe and only share with people you want in the group.
            </small>
          </div>
        )}

        <hr className="divider" />

        <h3 className="section-heading" style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>
          Members ({group.currentMembers?.length || 0})
        </h3>

        {group.currentMembers && group.currentMembers.length > 0 ? (
          <div className="members-list">
            {group.currentMembers.map((member, index) => {
              // Handle both populated and non-populated user objects
              const userData = member.user || member;
              const memberName = userData.name || userData.email || `Member ${index + 1}`;
              const memberEmail = userData.email || '';
              const memberInitial = memberName.charAt(0).toUpperCase();
              
              return (
                <div key={userData._id || index} className="member-card">
                  <div className="member-avatar">
                    {memberInitial}
                  </div>
                  <div className="member-info">
                    <div className="member-name">{memberName}</div>
                    <div className="member-role">
                      {memberEmail || 'Member'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
            No members yet. Be the first to join!
          </p>
        )}

        {/* Group Chat Section - Only visible to members */}
        {isMember && (
          <>
            <hr className="divider" />
            
            <h3 className="section-heading" style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>
              Group Chat
            </h3>

            <div className="group-chat-section">
              <div className="chat-messages" ref={chatContainerRef}>
                {messages.length === 0 ? (
                  <p style={{ 
                    color: 'var(--text-muted)', 
                    textAlign: 'center', 
                    padding: '2rem',
                    fontSize: '0.9rem'
                  }}>
                    No messages yet. Start the conversation!
                  </p>
                ) : (
                  messages.map((msg, index) => {
                    const isOwnMessage = msg.user._id === user._id || msg.user._id.toString() === user._id.toString();
                    const userName = msg.user.name || msg.user.email || 'User';
                    const userInitial = userName.charAt(0).toUpperCase();
                    
                    return (
                      <div key={msg._id || index} className={`chat-message ${isOwnMessage ? 'own' : ''}`}>
                        <div className="message-avatar">
                          {userInitial}
                        </div>
                        <div className="message-content">
                          <div className="message-header">
                            <span className="message-author">
                              {isOwnMessage ? 'You' : userName}
                            </span>
                            <span className="message-time">
                              {formatTime(msg.createdAt)}
                            </span>
                          </div>
                          <p className="message-text">{msg.text}</p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="chat-input-container">
                <input
                  type="text"
                  className="chat-input"
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={sendingMessage}
                />
                <button 
                  className="chat-send-button"
                  onClick={sendMessage} 
                  disabled={sendingMessage || !newMessage.trim()}
                >
                  {sendingMessage ? '...' : '📤 Send'}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default GroupDetail;
