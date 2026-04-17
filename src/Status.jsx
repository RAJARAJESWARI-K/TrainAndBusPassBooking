import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import NavigationKeys from './NavigationKeys';

function Status() {
  const navigate = useNavigate();
  const [statusObj, setStatusObj] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/applications/status/${user.id}`);
        setStatusObj(res.data);
      } catch (err) {
        if(err.response && err.response.status === 404) {
             setError("You haven't submitted any applications yet.");
        } else {
             setError("Could not fetch status.");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchStatus();
  }, [user.id]);

  return (
    <div className="container">
      <NavigationKeys />
      <h2 style={{marginTop: '-0.5rem'}}>Application Status</h2>

      {loading ? <p>Loading...</p> : error ? <p>{error}</p> : (
        <div className="pass-details">
          <p><strong>Pass Type:</strong> {statusObj.pass_type} {statusObj.is_renewal === 1 ? '(Renewal)' : ''}</p>
          <p><strong>Route:</strong> {statusObj.from_station} ➔ {statusObj.to_station}</p>
          <p><strong>Duration:</strong> {statusObj.duration}</p>
          <p><strong>Address:</strong> {statusObj.address}</p>
          <hr style={{borderColor: 'rgba(255,255,255,0.1)', margin: '1rem 0'}} />
          <div style={{display:'flex', justifyContent:'space-between', alignItems: 'center'}}>
            <p style={{margin: 0}}><strong>Status:</strong></p>
            <span className={`status-badge ${statusObj.status.toLowerCase()}`}>
              {statusObj.status}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default Status;