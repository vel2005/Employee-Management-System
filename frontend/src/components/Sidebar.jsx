import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, UserCheck, Clock, Calendar, DollarSign, Megaphone, BarChart2, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Sidebar = () => {
  const { isAdmin } = useAuth();

  const getLinkStyle = ({ isActive }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '0.85rem',
    padding: '0.75rem 1rem',
    borderRadius: 'var(--radius-sm)',
    color: isActive ? 'white' : 'var(--text-secondary)',
    background: isActive ? 'linear-gradient(135deg, var(--primary), #4338ca)' : 'transparent',
    textDecoration: 'none',
    fontWeight: isActive ? 700 : 500,
    fontSize: '0.9rem',
    transition: 'all 0.2s ease',
  });

  return (
    <aside
      style={{
        width: '250px',
        background: 'rgba(15, 23, 42, 0.6)',
        borderRight: '1px solid var(--border-color)',
        padding: '1.5rem 1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.4rem',
      }}
    >
      <div style={{ padding: '0 0.5rem 0.5rem 0.5rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {isAdmin ? 'Admin Portal' : 'Employee Workspace'}
      </div>

      <NavLink to="/dashboard" style={getLinkStyle}>
        <LayoutDashboard size={18} />
        <span>Dashboard</span>
      </NavLink>

      <NavLink to="/employees" style={getLinkStyle}>
        <Users size={18} />
        <span>Employee Directory</span>
      </NavLink>

      <NavLink to="/attendance" style={getLinkStyle}>
        <Clock size={18} />
        <span>Attendance</span>
      </NavLink>

      <NavLink to="/leaves" style={getLinkStyle}>
        <Calendar size={18} />
        <span>Leave Requests</span>
      </NavLink>

      <NavLink to="/payroll" style={getLinkStyle}>
        <DollarSign size={18} />
        <span>Payroll & Payslips</span>
      </NavLink>

      <NavLink to="/announcements" style={getLinkStyle}>
        <Megaphone size={18} />
        <span>Announcements</span>
      </NavLink>

      {isAdmin && (
        <NavLink to="/reports" style={getLinkStyle}>
          <BarChart2 size={18} />
          <span>Executive Reports</span>
        </NavLink>
      )}

      <NavLink to="/profile" style={getLinkStyle}>
        <UserCheck size={18} />
        <span>My Profile</span>
      </NavLink>

      {isAdmin && (
        <div style={{ marginTop: 'auto', padding: '0.85rem', background: 'rgba(236, 72, 153, 0.1)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(236, 72, 153, 0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--secondary)', fontWeight: 700, fontSize: '0.775rem' }}>
            <Shield size={16} />
            <span>Full Admin Rights Active</span>
          </div>
        </div>
      )}
    </aside>
  );
};
