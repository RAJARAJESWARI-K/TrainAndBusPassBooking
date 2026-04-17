import { useNavigate } from 'react-router-dom';

function StudentDashboard({ handleLogout }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  return (
    <div className="container">
      <div className="nav-bar">
        <h3>Hi, {user?.name}</h3>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </div>
      <h2>Student Dashboard</h2>

      <p style={{textAlign: 'center', marginBottom: '2rem'}}>
        Manage your smart pass journey seamlessly.
      </p>

      <button onClick={() => navigate('/apply')}>
        Apply for Pass
      </button>

      <button onClick={() => navigate('/status')} className="secondary">
        Check Application Status
      </button>

      <button onClick={() => navigate('/pass')} className="secondary">
        View Digital Pass
      </button>
    </div>
  );
}

export default StudentDashboard;