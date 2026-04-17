import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Licet from './assets/licet.png';
import { Eye, EyeOff } from 'lucide-react';

function Login({ setUser }) {
  const navigate = useNavigate();
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/login`, {
        loginId,
        password,
        role
      });

      const { token, user } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      setUser(user);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to connect to server. Ensure Backend API is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <img className="image" src={Licet} alt="Licet Logo" />
      <h2>Welcome Back</h2>
      
      {error && <p style={{color: '#ff4d4f', textAlign: 'center'}}>{error}</p>}

      <form onSubmit={handleLogin}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
          <button 
            type="button"
            className={role === 'student' ? '' : 'secondary'} 
            onClick={() => setRole('student')}
          >
            Student
          </button>
          <button 
            type="button"
            className={role === 'admin' ? '' : 'secondary'} 
            onClick={() => setRole('admin')}
          >
            Admin
          </button>
        </div>

        <input 
          placeholder="Register Number / Email" 
          value={loginId}
          onChange={e => setLoginId(e.target.value)}
          required
        />

        <div className="password-input">
          <input 
            type={showPassword ? "text" : "password"} 
            placeholder="Password" 
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            style={{ marginBottom: 0 }}
          />
          <button 
            type="button" 
            className="eye-btn"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>

        <button type="submit" disabled={loading} style={{ marginTop: '1.2rem' }}>
          {loading ? 'Logging in...' : `Login as ${role === 'admin' ? 'Admin' : 'Student'}`}
        </button>
      </form>
      
      {role === 'student' && (
        <p style={{textAlign: 'center', marginTop: '1rem'}}>
          Don't have an account? <button className="secondary" style={{width:'auto', padding:'0.5rem 1rem', marginTop:'0.5rem'}} onClick={() => navigate('/register')}>Register Here</button>
        </p>
      )}
    </div>
  );
}

export default Login;