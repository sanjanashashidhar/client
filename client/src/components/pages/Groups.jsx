import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { groupAPI, destinationAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Groups.css';

const Groups = () => {
  const { user } = useAuth();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [destinations, setDestinations] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    destination: '',
    description: '',
    maxMembers: 5,
    privacy: 'public',
    startDate: '',
    endDate: '',
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchGroups();
    fetchDestinations();
  }, []);

  const fetchDestinations = async () => {
    try {
      const response = await destinationAPI.getAll();
      setDestinations(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Error fetching destinations:', err);
    }
  };

  const fetchGroups = async () => {
    try {
      console.log('Fetching groups...');
      const response = await groupAPI.getAll();
      console.log('Raw response:', response);
      // Backend returns array directly
      const groupsData = Array.isArray(response.data) ? response.data : [];
      console.log('Fetched groups:', groupsData.length);
      console.log('Groups data:', groupsData);
      setGroups(groupsData);
      console.log('Groups state updated');
    } catch (err) {
      console.error('Error fetching groups:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Please login to create a group');
      return;
    }

    setCreating(true);
    try {
      const response = await groupAPI.create({
        name: formData.name,
        destination: formData.destination,
        description: formData.description,
        maxMembers: parseInt(formData.maxMembers),
        privacy: formData.privacy,
        travelDates: {
          startDate: formData.startDate,
          endDate: formData.endDate,
        },
      });
      
      console.log('Group created:', response.data);
      alert('Group created successfully!');
      setShowCreateModal(false);
      setFormData({
        name: '',
        destination: '',
        description: '',
        maxMembers: 5,
        privacy: 'public',
        startDate: '',
        endDate: '',
      });
      
      // Refresh the group list
      await fetchGroups();
    } catch (err) {
      console.error('Create group error:', err);
      alert(err.response?.data?.message || 'Failed to create group');
    } finally {
      setCreating(false);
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

  return (
    <div className="groups-page" style={{ background: 'var(--light-bg)', minHeight: '100vh', paddingBottom: '3rem' }}>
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
            Travel Groups
          </h1>
          <p style={{ fontSize: '1.25rem', opacity: 0.95 }}>
            Connect with fellow travelers and explore together
          </p>
        </div>
      </div>

      <div className="container">
      
      {/* Debug info */}
      {console.log('Rendering Groups component. Groups count:', groups.length, 'Groups:', groups)}
      
      {/* Create Group Button */}
      {user && (
        <div className="mb-4 text-end">
          <button 
            className="btn btn-primary btn-lg"
            onClick={() => setShowCreateModal(true)}
          >
            ✨ Create New Group
          </button>
        </div>
      )}
      
      {groups.length === 0 ? (
        <div className="no-groups">
          <div className="no-groups-icon">👥</div>
          <h3>No Groups Yet</h3>
          <p>Be the first to create a travel group!</p>
        </div>
      ) : (
        <div className="groups-grid">
          {groups.map((group) => {
            const memberCount = group.currentMembers?.length || 0;
            const maxMembers = group.maxMembers || 10;
            const memberPercentage = (memberCount / maxMembers) * 100;
            const isFull = memberCount >= maxMembers;

            return (
              <Link to={`/groups/${group._id}`} key={group._id} className="group-card">
                <div className="group-header">
                  <h3 className="group-name">{group.name}</h3>
                  <div className="group-destination">
                    📍 {group.destination?.title || group.destination?.city || 'Destination'}
                  </div>
                </div>

                <div className="group-body">
                  {group.description && (
                    <p className="group-description">{group.description}</p>
                  )}

                  <div className="group-meta">
                    <div className="group-meta-item">
                      <span>👥</span>
                      <strong>{memberCount}</strong> / {maxMembers}
                    </div>
                  </div>

                  <div className="group-members-bar">
                    <span className="members-label">
                      {memberCount} of {maxMembers} members
                    </span>
                    <div className="progress-bar">
                      <div 
                        className={`progress-fill ${isFull ? 'full' : ''}`}
                        style={{ width: `${memberPercentage}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="group-footer">
                  <span className={`group-privacy ${group.privacy}`}>
                    {group.privacy === 'private' ? '🔒' : '🌐'} {group.privacy}
                  </span>
                  <span className={`group-status ${group.status}`}>
                    {group.status}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
      </div>

      {/* Create Group Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Group</h2>
              <button className="modal-close" onClick={() => setShowCreateModal(false)}>×</button>
            </div>
            
            <form onSubmit={handleCreateGroup}>
              <div className="form-group mb-3">
                <label>Group Name *</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group mb-3">
                <label>Destination *</label>
                <select
                  className="form-control"
                  value={formData.destination}
                  onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                  required
                >
                  <option value="">Select a destination</option>
                  {destinations.map(dest => (
                    <option key={dest._id} value={dest._id}>
                      {dest.title} - {dest.city}, {dest.country}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group mb-3">
                <label>Description *</label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <label>Start Date *</label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label>End Date *</label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <label>Max Members *</label>
                  <input
                    type="number"
                    className="form-control"
                    min="2"
                    max="50"
                    value={formData.maxMembers}
                    onChange={(e) => setFormData({ ...formData, maxMembers: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label>Privacy *</label>
                  <select
                    className="form-control"
                    value={formData.privacy}
                    onChange={(e) => setFormData({ ...formData, privacy: e.target.value })}
                  >
                    <option value="public">🌐 Public - Anyone can join</option>
                    <option value="private">🔒 Private - Invite link required</option>
                  </select>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={creating}>
                  {creating ? 'Creating...' : 'Create Group'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Groups;
