import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Users, LogOut, User, ShieldAlert, Briefcase } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <Link to="/dashboard" className="navbar-brand">
        <div className="brand-icon">
          <Briefcase size={22} />
        </div>
        <span>EmpManager Pro</span>
      </Link>

      <div className="navbar-user">
        {user && (
          <>
            <div className="user-badge">
              <User size={16} style={{ color: 'var(--text-secondary)' }} />
              <span style={{ fontWeight: 600 }}>{user.username}</span>
              <span className={`role-pill ${user.role === 'ROLE_ADMIN' ? 'role-admin' : 'role-employee'}`}>
                {user.role === 'ROLE_ADMIN' ? 'ADMIN' : 'EMPLOYEE'}
              </span>
            </div>

            <button onClick={handleLogout} className="btn btn-secondary btn-icon" title="Logout">
              <LogOut size={18} />
              <span style={{ fontSize: '0.85rem' }}>Logout</span>
            </button>
          </>
        )}
      </div>
    </header>
  );
};
