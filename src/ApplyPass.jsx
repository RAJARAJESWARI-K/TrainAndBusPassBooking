import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import NavigationKeys from './NavigationKeys';

const TRAIN_STATIONS = [
  "Chennai Beach", "Chennai Fort", "Chennai Park", "Egmore", "Nungambakkam", "Kodambakkam", 
  "Mambalam", "Saidapet", "Guindy", "St Thomas Mount", "Pazhavanthangal", "Meenambakkam", 
  "Tirusulam", "Pallavaram", "Chromepet", "Tambaram", "Park Town", "Chintadripet", 
  "Chepauk", "Triplicane", "Light House", "Mundakakanniamman Koil", "Mylapore", 
  "Mandaveli", "Greenways Road", "Kotturpuram", "Kasturba Nagar", "Indira Nagar", 
  "Thiruvanmiyur", "Taramani", "Perungudi", "Velachery"
].sort();

const BUS_STATIONS = [
  "Broadway", "Central", "CMBT (Koyambedu)", "T. Nagar", "Adyar", "Vadapalani", 
  "Tambaram", "Guindy", "Velachery", "Thiruvanmiyur", "Avadi", "Ambattur", "Poonamallee"
].sort();

function ApplyPass() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user'));
  
  const [passType, setPassType] = useState('Train Pass');
  const [duration, setDuration] = useState('Monthly');
  const [fromStation, setFromStation] = useState('');
  const [toStation, setToStation] = useState('');
  const [address, setAddress] = useState('');
  const [isRenewal, setIsRenewal] = useState(false);
  
  const [file1, setFile1] = useState(null);
  const [file2, setFile2] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check if initializing as a renewal from passed state
    if (location.state && location.state.isRenewal) {
      setPassType(location.state.passType || 'Train Pass');
      setDuration(location.state.duration || 'Monthly');
      setFromStation(location.state.fromStation || '');
      setToStation(location.state.toStation || '');
      setAddress(location.state.address || '');
      setIsRenewal(true);
    }
  }, [location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (fromStation === toStation && fromStation !== '') {
        alert("From and To stations cannot be the same!");
        setLoading(false);
        return;
    }

    const formData = new FormData();
    formData.append('userId', user.id);
    formData.append('passType', passType);
    formData.append('duration', duration);
    formData.append('fromStation', fromStation);
    formData.append('toStation', toStation);
    formData.append('address', address);
    formData.append('isRenewal', isRenewal);
    
    if(file1) formData.append('documents', file1);
    if(file2) formData.append('documents', file2);

    try {
      await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/applications/apply`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      navigate('/status');
    } catch (error) {
      alert("Error submitting application. Backend may be offline.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const stations = passType === 'Train Pass' ? TRAIN_STATIONS : BUS_STATIONS;

  return (
    <div className="container" style={{maxWidth: '600px', marginTop: '5rem', marginBottom: '5rem'}}>
      <NavigationKeys />
      <h2 style={{marginTop: '-0.5rem'}}>{isRenewal ? 'Renew Pass' : 'Apply for Pass'}</h2>

      <form onSubmit={handleSubmit}>
        <p>Pass Type</p>
        <select value={passType} onChange={e => {setPassType(e.target.value); setFromStation(''); setToStation('');}}>
          <option value="Train Pass">Train Pass</option>
          <option value="Bus Pass">Bus Pass</option>
        </select>

        <p>Duration</p>
        <select value={duration} onChange={e => setDuration(e.target.value)}>
          <option value="Monthly">Monthly</option>
          <option value="Semester">Semester</option>
        </select>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ flex: 1 }}>
            <p>From Station</p>
            <select value={fromStation} onChange={e => setFromStation(e.target.value)} required>
              <option value="" disabled>Select Starting Point</option>
              {stations.map(station => (
                <option key={station} value={station}>{station}</option>
              ))}
            </select>
          </div>

          <div style={{ flex: 1 }}>
            <p>To Station</p>
            <select value={toStation} onChange={e => setToStation(e.target.value)} required>
              <option value="" disabled>Select Destination</option>
              {stations.map(station => (
                <option key={station} value={station}>{station}</option>
              ))}
            </select>
          </div>
        </div>

        <p>Residential Address</p>
        <textarea 
          placeholder="Enter your full residential address..." 
          value={address}
          onChange={e => setAddress(e.target.value)}
          required
          style={{
            width: '100%', padding: '1rem 1.2rem', marginBottom: '1.2rem', 
            background: 'rgba(0, 0, 0, 0.2)', border: '1px solid rgba(255, 255, 255, 0.1)', 
            borderRadius: '12px', color: '#fff', fontSize: '1rem', resize: 'vertical', minHeight: '80px'
          }}
        />

        <p>ID Proof</p>
        <input type="file" onChange={e => setFile1(e.target.files[0])} required={!isRenewal} />

        <p>Address / College Proof</p>
        <input type="file" onChange={e => setFile2(e.target.files[0])} required={!isRenewal} />
        
        {isRenewal && <p style={{fontSize: '0.8rem', color: '#10b981', marginTop: '-1rem'}}>* As this is a renewal, uploading documents is optional if already furnished.</p>}

        <button type="submit" disabled={loading}>
          {loading ? 'Submitting...' : isRenewal ? 'Submit Renewal Request' : 'Submit Application'}
        </button>
      </form>
    </div>
  );
}

export default ApplyPass;