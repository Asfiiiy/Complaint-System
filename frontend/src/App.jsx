import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import ComplaintForm from './components/ComplaintForm';
import AdminDashboard from './components/AdminDashboard';
import AdminLogin from './components/AdminLogin';
import Feedback from './components/Feedback'; // Added Feedback Import

function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // 1. App start hotay hi check karo: Kya purana Token hai?
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      setIsAdmin(true);
    }
    setCheckingAuth(false);
  }, []);

  // 2. Login hone par state update karo
  const handleLoginSuccess = () => {
    setIsAdmin(true);
  };

  // 3. Logout function
  const handleLogout = () => {
    localStorage.removeItem('adminToken'); // Token delete
    setIsAdmin(false); // Gate band
  };

  // 4. Protected Route (Gatekeeper Component)
  // Agar login nahi hai, to wapas Login page par bhej do
  const ProtectedRoute = ({ children }) => {
    if (checkingAuth) return null; // Wait for check
    if (!isAdmin) {
      return <Navigate to="/admin-login" replace />;
    }
    return (
      <div className="relative">
        {children}
      </div>
    );
  };

  return (
    <Router>
      <div className="App bg-slate-50 min-h-screen text-slate-800">
        <Routes>
          {/* Public: Koi bhi access kar sakta hai */}
          <Route path="/" element={<ComplaintForm />} />
          <Route path="/feedback/:token" element={<Feedback />} /> {/* Added Feedback Route */}

          {/* Login Page: Agar pehle se login hai to Dashboard par bhejo */}
          <Route
            path="/admin-login"
            element={isAdmin ? <Navigate to="/admin" /> : <AdminLogin onLogin={handleLoginSuccess} />}
          />


          {/* Secure: Unified Admin Dashboard (Master & Dept) */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;