import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = ({ user, onLogout }) => {
  return (
    <header style={{ background: '#1f2937', color: 'white', padding: '14px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <Link to="/" style={{ color: 'white', textDecoration: 'none', fontWeight: 700, fontSize: 20 }}>
            Exam System
          </Link>
        </div>
        <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
          <span>{user.name}</span>
          <Link to="/" style={{ color: 'white', textDecoration: 'none' }}>
            Dashboard
          </Link>
          <Link to="/resources" style={{ color: '#fbbf24', textDecoration: 'none', fontWeight: 600 }}>
            📚 Resources
          </Link>
          <Link to="/analytics" style={{ color: '#fbbf24', textDecoration: 'none', fontWeight: 600 }}>
            📊 Progress
          </Link>
          {user.role === 'admin' && (
            <Link to="/admin" style={{ color: '#fbbf24', textDecoration: 'none', fontWeight: 600 }}>
              Admin Panel
            </Link>
          )}
          <button onClick={onLogout} style={{ padding: '8px 14px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
