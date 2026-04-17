import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';

function NavigationKeys() {
  const navigate = useNavigate();

  return (
    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
      <button 
        className="secondary" 
        style={{ width: '40px', height: '40px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}
        onClick={() => navigate(-1)}
        title="Go Back"
      >
        <ArrowLeft size={20} />
      </button>
      <button 
        className="secondary" 
        style={{ width: '40px', height: '40px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}
        onClick={() => navigate(1)}
        title="Go Forward"
      >
        <ArrowRight size={20} />
      </button>
    </div>
  );
}

export default NavigationKeys;
