import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function AdminDashboard({ handleLogout }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchApplications = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/applications/all`);
      setApplications(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      await axios.put(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/applications/update-status/${id}`, { status });
      fetchApplications(); // Refresh list
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="container" style={{maxWidth: '800px', marginTop: '5rem', marginBottom: '5rem'}}>
      <div className="nav-bar">
        <h2>Admin Dashboard</h2>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </div>

      <h3>Recent Applications</h3>

      {loading ? <p>Loading...</p> : (
        applications.length === 0 ? <p>No applications found.</p> :
        applications.map(app => (
          <div key={app.id} className="admin-card">
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                <div style={{flex: 1}}>
                    <p style={{color: '#c4b5fd'}}><strong>Student:</strong> {app.name} ({app.register_number})</p>
                    <p><strong>Pass:</strong> {app.pass_type} ({app.duration}) {app.is_renewal === 1 && <span style={{color: '#10b981'}}>[Renewal Request]</span>}</p>
                    <p><strong>Route:</strong> {app.from_station} ➔ {app.to_station}</p>
                    <p><strong>Address:</strong> {app.address}</p>
                </div>
                <span className={`status-badge ${app.status.toLowerCase()}`}>{app.status}</span>
            </div>
            
            {app.status === 'Pending' && (
              <div className="admin-actions">
                <button className="btn-approve" onClick={() => handleUpdateStatus(app.id, 'Approved')}>Approve</button>
                <button className="btn-reject" onClick={() => handleUpdateStatus(app.id, 'Rejected')}>Reject</button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default AdminDashboard;