import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { destinationAPI, itineraryAPI, groupAPI } from '../services/api';
import axios from 'axios';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    destinations: 0,
    itineraries: 0,
    groups: 0,
    users: 0
  });
  const [destinations, setDestinations] = useState([]);
  const [itineraries, setItineraries] = useState([]);
  const [groups, setGroups] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [destRes, itinRes, groupRes] = await Promise.all([
        destinationAPI.getAll(),
        itineraryAPI.getAll(),
        groupAPI.getAll()
      ]);

      const destData = Array.isArray(destRes.data) ? destRes.data : destRes.data.destinationGuides || [];
      const itinData = Array.isArray(itinRes.data) ? itinRes.data : itinRes.data.itineraries || [];
      const groupData = Array.isArray(groupRes.data) ? groupRes.data : groupRes.data.groups || [];

      setDestinations(destData);
      setItineraries(itinData);
      setGroups(groupData);

      setStats({
        destinations: destData.length,
        itineraries: itinData.length,
        groups: groupData.length,
        users: 0 // Can be fetched from a users endpoint if available
      });
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteDestination = async (id) => {
    if (window.confirm('Are you sure you want to delete this destination?')) {
      try {
        await destinationAPI.delete(id);
        setDestinations(destinations.filter(d => d._id !== id));
        setStats(prev => ({ ...prev, destinations: prev.destinations - 1 }));
        alert('Destination deleted successfully');
      } catch (err) {
        alert('Failed to delete destination');
      }
    }
  };

  const deleteItinerary = async (id) => {
    if (window.confirm('Are you sure you want to delete this itinerary?')) {
      try {
        await itineraryAPI.delete(id);
        setItineraries(itineraries.filter(i => i._id !== id));
        setStats(prev => ({ ...prev, itineraries: prev.itineraries - 1 }));
        alert('Itinerary deleted successfully');
      } catch (err) {
        alert('Failed to delete itinerary');
      }
    }
  };

  if (loading) {
    return (
      <div className="container my-5">
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: 'var(--light-bg)', minHeight: '100vh', paddingTop: '2rem', paddingBottom: '3rem' }}>
      <div className="container">
        {/* Header */}
        <div className="mb-5">
          <h1 className="mb-2" style={{ color: 'var(--text-dark)', fontSize: '2.5rem', fontWeight: 'bold' }}>
            🛡️ Admin Dashboard
          </h1>
          <p className="text-muted">Manage your travel platform</p>
        </div>

        {/* Stats Cards */}
        <div className="row g-4 mb-5">
          <div className="col-md-6 col-lg-3">
            <div className="card border-0 shadow-sm h-100" style={{ background: 'linear-gradient(135deg, var(--primary-color), var(--primary-hover))' }}>
              <div className="card-body text-white">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="text-white-50 mb-2">Destinations</h6>
                    <h2 className="mb-0 fw-bold">{stats.destinations}</h2>
                  </div>
                  <div style={{ fontSize: '3rem', opacity: 0.3 }}>🗺️</div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-6 col-lg-3">
            <div className="card border-0 shadow-sm h-100" style={{ background: 'linear-gradient(135deg, var(--accent-color), #003D4F)' }}>
              <div className="card-body text-white">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="text-white-50 mb-2">Itineraries</h6>
                    <h2 className="mb-0 fw-bold">{stats.itineraries}</h2>
                  </div>
                  <div style={{ fontSize: '3rem', opacity: 0.3 }}>📋</div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-6 col-lg-3">
            <div className="card border-0 shadow-sm h-100" style={{ background: 'linear-gradient(135deg, var(--success-color), #059669)' }}>
              <div className="card-body text-white">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="text-white-50 mb-2">Groups</h6>
                    <h2 className="mb-0 fw-bold">{stats.groups}</h2>
                  </div>
                  <div style={{ fontSize: '3rem', opacity: 0.3 }}>👥</div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-6 col-lg-3">
            <div className="card border-0 shadow-sm h-100" style={{ background: 'linear-gradient(135deg, var(--warning-color), #d97706)' }}>
              <div className="card-body text-white">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="text-white-50 mb-2">Total Users</h6>
                    <h2 className="mb-0 fw-bold">{stats.users}</h2>
                  </div>
                  <div style={{ fontSize: '3rem', opacity: 0.3 }}>👤</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <ul className="nav nav-tabs mb-4" style={{ borderBottom: '2px solid var(--border-color)' }}>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
              style={{
                color: activeTab === 'overview' ? 'var(--primary-color)' : 'var(--text-muted)',
                borderBottom: activeTab === 'overview' ? '3px solid var(--primary-color)' : 'none',
                background: 'none',
                border: 'none',
                fontWeight: activeTab === 'overview' ? 'bold' : 'normal'
              }}
            >
              📊 Overview
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === 'destinations' ? 'active' : ''}`}
              onClick={() => setActiveTab('destinations')}
              style={{
                color: activeTab === 'destinations' ? 'var(--primary-color)' : 'var(--text-muted)',
                borderBottom: activeTab === 'destinations' ? '3px solid var(--primary-color)' : 'none',
                background: 'none',
                border: 'none',
                fontWeight: activeTab === 'destinations' ? 'bold' : 'normal'
              }}
            >
              🗺️ Destinations
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === 'itineraries' ? 'active' : ''}`}
              onClick={() => setActiveTab('itineraries')}
              style={{
                color: activeTab === 'itineraries' ? 'var(--primary-color)' : 'var(--text-muted)',
                borderBottom: activeTab === 'itineraries' ? '3px solid var(--primary-color)' : 'none',
                background: 'none',
                border: 'none',
                fontWeight: activeTab === 'itineraries' ? 'bold' : 'normal'
              }}
            >
              📋 Itineraries
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === 'groups' ? 'active' : ''}`}
              onClick={() => setActiveTab('groups')}
              style={{
                color: activeTab === 'groups' ? 'var(--primary-color)' : 'var(--text-muted)',
                borderBottom: activeTab === 'groups' ? '3px solid var(--primary-color)' : 'none',
                background: 'none',
                border: 'none',
                fontWeight: activeTab === 'groups' ? 'bold' : 'normal'
              }}
            >
              👥 Groups
            </button>
          </li>
        </ul>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="row g-4">
            <div className="col-12">
              <div className="card border-0 shadow-sm">
                <div className="card-body">
                  <h4 className="mb-4">Quick Actions</h4>
                  <div className="d-flex gap-3 flex-wrap">
                    <Link to="/admin/create-destination" className="btn btn-primary btn-lg">
                      ➕ Add Destination
                    </Link>
                    <Link to="/create-itinerary" className="btn btn-success btn-lg">
                      📝 Create Itinerary
                    </Link>
                    <button className="btn btn-outline-primary btn-lg" onClick={fetchDashboardData}>
                      🔄 Refresh Data
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-md-6">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <h5 className="mb-4">Recent Destinations</h5>
                  {destinations.slice(0, 5).map(dest => (
                    <div key={dest._id} className="d-flex justify-content-between align-items-center mb-3 pb-3 border-bottom">
                      <div>
                        <h6 className="mb-1">{dest.title}</h6>
                        <small className="text-muted">📍 {dest.city}, {dest.country}</small>
                      </div>
                      <span className="badge bg-primary">{dest.averageRating?.toFixed(1) || 'N/A'} ⭐</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="col-md-6">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-body">
                  <h5 className="mb-4">Recent Itineraries</h5>
                  {itineraries.slice(0, 5).map(itin => (
                    <div key={itin._id} className="d-flex justify-content-between align-items-center mb-3 pb-3 border-bottom">
                      <div>
                        <h6 className="mb-1">{itin.title}</h6>
                        <small className="text-muted">📅 {itin.duration || 'N/A'}</small>
                      </div>
                      <span className="badge bg-success">{itin.isPublic ? '🌐 Public' : '🔒 Private'}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'destinations' && (
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="mb-0">All Destinations</h4>
                <Link to="/admin/create-destination" className="btn btn-primary">
                  ➕ Add New
                </Link>
              </div>
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Location</th>
                      <th>Rating</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {destinations.map(dest => (
                      <tr key={dest._id}>
                        <td>
                          <div className="d-flex align-items-center">
                            <img 
                              src={dest.photos?.[0] || 'https://via.placeholder.com/50'} 
                              alt={dest.title}
                              style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '0.5rem', marginRight: '1rem' }}
                            />
                            <strong>{dest.title}</strong>
                          </div>
                        </td>
                        <td>📍 {dest.city}, {dest.country}</td>
                        <td>
                          <span className="badge bg-warning">⭐ {dest.averageRating?.toFixed(1) || 'N/A'}</span>
                        </td>
                        <td>
                          <div className="d-flex gap-2">
                            <Link 
                              to={`/destinations/${dest._id}`}
                              className="btn btn-sm btn-outline-primary"
                            >
                              👁️ View
                            </Link>
                            <button 
                              onClick={() => deleteDestination(dest._id)}
                              className="btn btn-sm btn-outline-danger"
                            >
                              🗑️ Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'itineraries' && (
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="mb-0">All Itineraries</h4>
                <Link to="/create-itinerary" className="btn btn-success">
                  ➕ Create New
                </Link>
              </div>
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Destination</th>
                      <th>Duration</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {itineraries.map(itin => (
                      <tr key={itin._id}>
                        <td><strong>{itin.title}</strong></td>
                        <td>📍 {itin.destination}</td>
                        <td>📅 {itin.duration || 'N/A'}</td>
                        <td>
                          <span className={`badge ${itin.isPublic ? 'bg-success' : 'bg-secondary'}`}>
                            {itin.isPublic ? '🌐 Public' : '🔒 Private'}
                          </span>
                        </td>
                        <td>
                          <div className="d-flex gap-2">
                            <Link 
                              to={`/itineraries/${itin._id}`}
                              className="btn btn-sm btn-outline-primary"
                            >
                              👁️ View
                            </Link>
                            <button 
                              onClick={() => deleteItinerary(itin._id)}
                              className="btn btn-sm btn-outline-danger"
                            >
                              🗑️ Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'groups' && (
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h4 className="mb-4">All Travel Groups</h4>
              <div className="row g-4">
                {groups.map(group => (
                  <div key={group._id} className="col-md-6 col-lg-4">
                    <div className="card h-100 border-0 shadow-sm">
                      <div className="card-body">
                        <h5 className="card-title">{group.name}</h5>
                        <p className="text-muted mb-2">📍 {group.destination?.title || group.destination?.city || 'Unknown'}</p>
                        <div className="d-flex gap-2 mb-3">
                          <span className="badge bg-primary">
                            {group.privacy === 'private' ? '🔒' : '🌐'} {group.privacy}
                          </span>
                          <span className="badge bg-success">
                            👥 {group.currentMembers?.length || 0}/{group.maxMembers}
                          </span>
                        </div>
                        <Link to={`/groups/${group._id}`} className="btn btn-sm btn-outline-primary w-100">
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
