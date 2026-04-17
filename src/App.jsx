import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./Login";
import Register from "./Register";
import StudentDashboard from "./StudentDashboard";
import ApplyPass from "./ApplyPass";
import Status from "./Status";
import DigitalPass from "./DigitalPass";
import AdminDashboard from "./AdminDashboard";

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check if user is logged in from local storage
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={!user ? <Login setUser={setUser} /> : user.role === 'admin' ? <Navigate to="/admin-dashboard" /> : <Navigate to="/dashboard" />} />
        <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />
        
        {/* Student Routes */}
        {user && user.role === 'student' && (
          <>
            <Route path="/dashboard" element={<StudentDashboard handleLogout={handleLogout} />} />
            <Route path="/apply" element={<ApplyPass />} />
            <Route path="/status" element={<Status />} />
            <Route path="/pass" element={<DigitalPass />} />
          </>
        )}

        {/* Admin Routes */}
        {user && user.role === 'admin' && (
          <Route path="/admin-dashboard" element={<AdminDashboard handleLogout={handleLogout} />} />
        )}

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;