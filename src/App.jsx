import { useState, useCallback } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import StudentView from './pages/StudentView';
import AdminView   from './pages/AdminView';
import './styles/index.css';

// Simple toast manager
const Toast = ({ toasts }) => (
  <div className="toast-container">
    {toasts.map(t => (
      <div key={t.id} className={`toast toast-${t.type}`}>{t.msg}</div>
    ))}
  </div>
);

const App = () => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((msg, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  }, []);

  return (
    <BrowserRouter>
      <div className="app-shell">
        {/* ── Navbar ── */}
        <nav className="navbar">
          <span className="navbar-brand">🎓 College ERP — Leave Management</span>
          <div className="navbar-links">
            <NavLink to="/student" className={({ isActive }) => `nav-btn${isActive ? ' active' : ''}`}>
              Student
            </NavLink>
            <NavLink to="/admin" className={({ isActive }) => `nav-btn${isActive ? ' active' : ''}`}>
              Admin
            </NavLink>
          </div>
        </nav>

        {/* ── Pages ── */}
        <main className="page-content">
          <Routes>
            <Route path="/"        element={<Navigate to="/student" replace />} />
            <Route path="/student" element={<StudentView onToast={addToast} />} />
            <Route path="/admin"   element={<AdminView   onToast={addToast} />} />
          </Routes>
        </main>

        <Toast toasts={toasts} />
      </div>
    </BrowserRouter>
  );
};

export default App;
