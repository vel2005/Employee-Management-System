import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Users, UserCheck, UserX, Building2, Plus, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    departmentsCount: 0,
  });
  const [recentEmployees, setRecentEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch employee list for dashboard statistics calculation
      const res = await axiosInstance.get('/employees?size=50');
      const employees = res.data.content || [];
      const total = res.data.totalElements || employees.length;

      const active = employees.filter((e) => e.status === 'ACTIVE').length;
      const inactive = employees.filter((e) => e.status === 'INACTIVE').length;

      const depts = new Set(employees.map((e) => e.department));

      setStats({
        total,
        active,
        inactive,
        departmentsCount: depts.size,
      });

      setRecentEmployees(employees.slice(0, 5));
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard Overview</h1>
          <p className="page-subtitle">Welcome back, {user?.username}! Here is your organization summary.</p>
        </div>
        {isAdmin && (
          <Link to="/employees?action=new" className="btn btn-primary">
            <Plus size={18} />
            <span>Add New Employee</span>
          </Link>
        )}
      </div>

      {/* KPI Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-val">{loading ? '-' : stats.total}</div>
            <div className="stat-label">Total Staff</div>
          </div>
          <div className="stat-icon-wrapper" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
            <Users size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-val" style={{ color: 'var(--success)' }}>{loading ? '-' : stats.active}</div>
            <div className="stat-label">Active Employees</div>
          </div>
          <div className="stat-icon-wrapper" style={{ background: 'var(--success-light)', color: 'var(--success)' }}>
            <UserCheck size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-val" style={{ color: '#f87171' }}>{loading ? '-' : stats.inactive}</div>
            <div className="stat-label">Inactive / On Leave</div>
          </div>
          <div className="stat-icon-wrapper" style={{ background: 'var(--danger-light)', color: '#f87171' }}>
            <UserX size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-val" style={{ color: 'var(--warning)' }}>{loading ? '-' : stats.departmentsCount}</div>
            <div className="stat-label">Departments</div>
          </div>
          <div className="stat-icon-wrapper" style={{ background: 'var(--warning-light)', color: 'var(--warning)' }}>
            <Building2 size={24} />
          </div>
        </div>
      </div>

      {/* Recent Employees Table */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Recent Employees</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Latest additions to the workforce</p>
          </div>
          <Link to="/employees" className="btn btn-secondary" style={{ fontSize: '0.85rem' }}>
            <span>View All</span>
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}>
            <div className="spinner" style={{ margin: '0 auto', borderColor: 'var(--primary)', borderTopColor: 'transparent' }}></div>
          </div>
        ) : recentEmployees.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-secondary)' }}>
            No employee records found.
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Joining Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentEmployees.map((emp) => (
                  <tr key={emp.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{emp.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{emp.email}</div>
                    </td>
                    <td>{emp.department}</td>
                    <td>{emp.designation}</td>
                    <td>{emp.dateOfJoining}</td>
                    <td>
                      <span className={`status-badge ${emp.status === 'ACTIVE' ? 'status-active' : 'status-inactive'}`}>
                        {emp.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
