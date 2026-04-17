import { useState, useEffect } from 'react';
import axios from 'axios';
import './AdminDashboard.css';
import './Dashboard.css';
import './DarkTheme.css';

const AdminDashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('pending');
  const [pendingUsers, setPendingUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [darkTheme, setDarkTheme] = useState(() => {
    const saved = localStorage.getItem('darkTheme');
    return saved ? JSON.parse(saved) : true; // Default to dark for admin
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (darkTheme) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  }, [darkTheme]);

  const toggleTheme = () => {
    const newTheme = !darkTheme;
    setDarkTheme(newTheme);
    localStorage.setItem('darkTheme', JSON.stringify(newTheme));
  };

  const loadData = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const [pendingRes, allRes, statsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/admin/pending-users', config),
        axios.get('http://localhost:5000/api/admin/all-users', config),
        axios.get('http://localhost:5000/api/admin/stats', config)
      ]);

      setPendingUsers(pendingRes.data.users);
      setAllUsers(allRes.data.users);
      setStats(statsRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error loading data:', error);
      setLoading(false);
    }
  };

  const handleApprove = async (userId) => {
    if (!confirm('Are you sure you want to approve this factory manager?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `http://localhost:5000/api/admin/approve-user/${userId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert('✅ User approved successfully!');
      loadData();
    } catch (error) {
      alert('Error approving user: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleReject = async (userId) => {
    const reason = prompt('Enter rejection reason:');
    if (!reason) return;

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `http://localhost:5000/api/admin/reject-user/${userId}`,
        { reason },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert('❌ User rejected');
      loadData();
    } catch (error) {
      alert('Error rejecting user: ' + (error.response?.data?.message || error.message));
    }
  };

  if (loading) {
    return (
      <div className="dashboard dark-theme">
        <div style={{ padding: '3rem', textAlign: 'center', color: '#fff' }}>
          <h2>Loading...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className={`dashboard ${darkTheme ? 'dark-theme' : ''}`}>
      <button className="theme-toggle" onClick={toggleTheme}>
        {darkTheme ? '☀️' : '🌙'}
      </button>

      <nav className="dashboard-nav">
        <div className="nav-left">
          <div className="dashboard-logo">
            <img src="/bg.png" alt="KrineX" style={{ height: '35px', width: 'auto' }} />
          </div>
        </div>
        
        <div className="nav-right">
          <div className="user-info">
            
            <div className="user-details">
              <span className="user-name">Admin</span>
              <span className="user-role">Administrator</span>
            </div>
          </div>
          <button onClick={onLogout} className="logout-btn">Logout</button>
        </div>
      </nav>

      <div className="dashboard-container">
        <aside className="dashboard-sidebar">
          <button 
            className={`sidebar-btn ${activeTab === 'pending' ? 'active' : ''}`}
            onClick={() => setActiveTab('pending')}
          >
            
            <span>Pending Approvals</span>
          </button>
          <button 
            className={`sidebar-btn ${activeTab === 'all-users' ? 'active' : ''}`}
            onClick={() => setActiveTab('all-users')}
          >
            
            <span>All Users</span>
          </button>
          <button 
            className={`sidebar-btn ${activeTab === 'stats' ? 'active' : ''}`}
            onClick={() => setActiveTab('stats')}
          >
           
            <span>Statistics</span>
          </button>
        </aside>

        <main className="dashboard-main">
          {activeTab === 'pending' && (
            <>
              <div className="main-header">
                <div>
                  <h1>Pending Approvals</h1>
                  <p className="subtitle">Factory managers waiting for approval</p>
                </div>
              </div>

              {pendingUsers.length === 0 ? (
                <div className="dashboard-card">
                  <div style={{ padding: '3rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✅</div>
                    <h3>No Pending Approvals</h3>
                    <p style={{ color: 'rgba(255,255,255,0.7)' }}>All factory manager registrations have been processed</p>
                  </div>
                </div>
              ) : (
                <div className="dashboard-card">
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ background: '#f5f5f5', borderBottom: '2px solid #ddd' }}>
                          <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Full Name</th>
                          <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Email</th>
                          <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Phone</th>
                          <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Company</th>
                          <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>City</th>
                          <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Registered</th>
                          <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pendingUsers.map((user, index) => (
                          <tr key={user.id} style={{ borderBottom: '1px solid #e0e0e0' }}>
                            <td style={{ padding: '1rem' }}>{user.fullName}</td>
                            <td style={{ padding: '1rem' }}>{user.email}</td>
                            <td style={{ padding: '1rem' }}>{user.phone || '-'}</td>
                            <td style={{ padding: '1rem' }}>{user.companyName || '-'}</td>
                            <td style={{ padding: '1rem' }}>{user.city || '-'}</td>
                            <td style={{ padding: '1rem' }}>
                              {new Date(user.createdAt).toLocaleDateString()}
                            </td>
                            <td style={{ padding: '1rem' }}>
                              <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button
                                  onClick={() => handleApprove(user.id)}
                                  style={{
                                    padding: '0.5rem 1rem',
                                    background: '#4caf50',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontWeight: 600
                                  }}
                                >
                                  ✓ Approve
                                </button>
                                <button
                                  onClick={() => handleReject(user.id)}
                                  style={{
                                    padding: '0.5rem 1rem',
                                    background: '#f44336',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontWeight: 600
                                  }}
                                >
                                  ✗ Reject
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab === 'all-users' && (
            <>
              <div className="main-header">
                <div>
                  <h1>All Users</h1>
                  <p className="subtitle">Complete user directory</p>
                </div>
              </div>

              <div className="dashboard-card">
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#f5f5f5', borderBottom: '2px solid #ddd' }}>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Name</th>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Email</th>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Role</th>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Status</th>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600 }}>Registered</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allUsers.map((user) => (
                        <tr key={user.id} style={{ borderBottom: '1px solid #e0e0e0' }}>
                          <td style={{ padding: '1rem' }}>{user.fullName}</td>
                          <td style={{ padding: '1rem' }}>{user.email}</td>
                          <td style={{ padding: '1rem' }}>
                            <span style={{
                              padding: '0.3rem 0.8rem',
                              background: user.role === 'factory-manager' ? '#667eea20' : '#4caf5020',
                              color: user.role === 'factory-manager' ? '#667eea' : '#4caf50',
                              borderRadius: '12px',
                              fontSize: '0.85rem',
                              fontWeight: 600
                            }}>
                              {user.role}
                            </span>
                          </td>
                          <td style={{ padding: '1rem' }}>
                            {user.role === 'factory-manager' ? (
                              <span style={{
                                padding: '0.3rem 0.8rem',
                                background: user.isApproved ? '#4caf5020' : '#ff980020',
                                color: user.isApproved ? '#4caf50' : '#ff9800',
                                borderRadius: '12px',
                                fontSize: '0.85rem',
                                fontWeight: 600
                              }}>
                                {user.isApproved ? '✓ Approved' : '⏳ Pending'}
                              </span>
                            ) : (
                              <span style={{ color: '#999' }}>N/A</span>
                            )}
                          </td>
                          <td style={{ padding: '1rem' }}>
                            {new Date(user.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === 'stats' && (
            <>
              <div className="main-header">
                <div>
                  <h1>Statistics</h1>
                  <p className="subtitle">Platform overview</p>
                </div>
              </div>

              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-header">
                    <div className="stat-icon" style={{ background: '#667eea15', color: '#667eea' }}>
                      👥
                    </div>
                  </div>
                  <div className="stat-body">
                    <h3>{stats.totalUsers || 0}</h3>
                    <p>Total Users</p>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-header">
                    <div className="stat-icon" style={{ background: '#ff980015', color: '#ff9800' }}>
                      ⏳
                    </div>
                  </div>
                  <div className="stat-body">
                    <h3>{stats.pendingApprovals || 0}</h3>
                    <p>Pending Approvals</p>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-header">
                    <div className="stat-icon" style={{ background: '#4caf5015', color: '#4caf50' }}>
                      ✓
                    </div>
                  </div>
                  <div className="stat-body">
                    <h3>{stats.approvedManagers || 0}</h3>
                    <p>Approved Managers</p>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-header">
                    <div className="stat-icon" style={{ background: '#00d4ff15', color: '#00d4ff' }}>
                      📱
                    </div>
                  </div>
                  <div className="stat-body">
                    <h3>{stats.totalDevices || 0}</h3>
                    <p>Total Devices</p>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-header">
                    <div className="stat-icon" style={{ background: '#764ba215', color: '#764ba2' }}>
                      📦
                    </div>
                  </div>
                  <div className="stat-body">
                    <h3>{stats.totalInventory || 0}</h3>
                    <p>Inventory Items</p>
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
