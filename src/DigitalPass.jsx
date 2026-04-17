import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import axios from 'axios';
import NavigationKeys from './NavigationKeys';

function DigitalPass() {
  const navigate = useNavigate();
  const [passData, setPassData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    const fetchPass = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/applications/pass/${user.id}`);
        setPassData(res.data);
      } catch (err) {
        setError('No approved pass found. Please check your application status.');
      } finally {
        setLoading(false);
      }
    };
    fetchPass();
  }, [user.id]);

  const handleRenew = () => {
    navigate('/apply', { state: { 
        isRenewal: true, 
        passType: passData.pass_type,
        duration: passData.duration,
        fromStation: passData.from_station,
        toStation: passData.to_station,
        address: passData.address
    }});
  };

  return (
    <div className="container">
      <NavigationKeys />
      <h2 style={{marginTop: '-0.5rem'}}>Your Digital Pass</h2>

      {loading ? <p>Loading...</p> : error ? <p style={{color: '#ff4d4f', textAlign: 'center'}}>{error}</p> : (
        <>
          <div className="pass-details">
            <p><strong>Name:</strong> {passData.name}</p>
            <p><strong>Register No:</strong> {passData.register_number}</p>
            <hr style={{borderColor: 'rgba(255,255,255,0.1)', margin: '1rem 0'}} />
            <p><strong>Pass Type:</strong> {passData.pass_type}</p>
            <p><strong>Route:</strong> {passData.from_station} ➔ {passData.to_station}</p>
            <p><strong>Validity:</strong> {passData.duration}</p>
            <p><strong>Address:</strong> {passData.address}</p>

            <div className="qr-container">
               <QRCodeSVG value={JSON.stringify({
                   id: passData.id,
                   name: passData.name,
                   reg: passData.register_number,
                   type: passData.pass_type,
                   route: `${passData.from_station} to ${passData.to_station}`
               })} size={150} />
            </div>
            <p style={{textAlign:'center', fontSize: '0.8rem'}}>Scan to verify authenticity</p>
          </div>

          <button style={{marginTop: '1.5rem'}} onClick={handleRenew}>
             Renew this Pass
          </button>
        </>
      )}
    </div>
  );
}

export default DigitalPass;