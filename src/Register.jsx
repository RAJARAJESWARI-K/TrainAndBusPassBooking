import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import NavigationKeys from './NavigationKeys';
import { Eye, EyeOff } from 'lucide-react';

function Register({ setUser }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    registerNumber: '',
    password: '',
    role: 'student'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/register`, formData);
      alert('Registration successful! Please login.');
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };

  return (
    <div className="container" style={{maxWidth: '500px'}}>
      <NavigationKeys />
      <h2 style={{marginTop: '-1rem'}}>Student Registration</h2>
      
      {error && <p style={{color: '#ff4d4f', textAlign: 'center'}}>{error}</p>}

      <form onSubmit={handleSubmit}>
        <input 
          name="name"
          placeholder="Full Name" 
          value={formData.name}
          onChange={handleChange}
          required
        />
        <input 
          name="email"
          type="email"
          placeholder="Email Address" 
          value={formData.email}
          onChange={handleChange}
          required
        />
        <input 
          name="registerNumber"
          placeholder="Register Number" 
          value={formData.registerNumber}
          onChange={handleChange}
          required
        />

        <div className="password-input">
          <input 
            name="password"
            type={showPassword ? "text" : "password"} 
            placeholder="Password" 
            value={formData.password}
            onChange={handleChange}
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

        <button type="submit" disabled={loading} style={{marginTop: '1.2rem'}}>
          {loading ? 'Registering...' : 'Register as Student'}
        </button>
      </form>
      
      <p style={{textAlign: 'center', marginTop: '1rem'}}>
        Already have an account? <button className="secondary" style={{width:'auto', padding:'0.5rem 1rem', marginTop:'0.5rem'}} onClick={() => navigate('/')}>Login Here</button>
      </p>
    </div>
  );
}

export default Register;
