import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Users, Clock, CalendarCheck, DollarSign, Plus, CheckCircle, XCircle, Megaphone, BarChart2, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Toast } from '../components/Toast';

export const AdminDashboard = () => {
  const { user } = useAuth();
  const [report, setReport] = useState(null);
  const [pendingLeaves, setPendingLeaves] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [reportRes, leavesRes, annRes] = await Promise.all([
        axiosInstance.get('/reports/summary'),
        axiosInstance.get('/leaves/pending'),
        axiosInstance.get('/announcements'),
      ]);

      setReport(reportRes.data);
      setPendingLeaves(leavesRes.data || []);
      setAnnouncements((annRes.data || []).slice(0, 3));
    } catch (err) {
      console.error('Admin dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveApproval = async (id, status) => {
    try {
      await axiosInstance.put(`/leaves/${id}/approval`, { status, adminComment: `Processed by ${user.username}` });
      setToast({ message: `Leave request ${status.toLowerCase()} successfully`, type: 'success' });
      fetchDashboardData();
    } catch (err) {
      setToast({ message: 'Failed to process leave request', type: 'error' });
    }
  };

  return (
    <div className="page-wrapper">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--secondary)', fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.2rem' }}>
            <Shield size={18} />
            <span>ADMINISTRATOR CONTROL PANEL</span>
          </div>
          <h1 className="page-title">Executive Operations Center</h1>
          <p className="page-subtitle">Full administrative oversight for employees, attendance, leaves, payroll, & reports</p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/reports" className="btn btn-secondary">
            <BarChart2 size={18} />
            <span>Executive Reports</span>
          </Link>
          <Link to="/employees?action=new" className="btn btn-primary">
            <Plus size={18} />
            <span>Add Employee</span>
          </Link>
        </div>
      </div>

      {/* KPI Overview Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-val">{loading ? '-' : report?.totalEmployees || 0}</div>
            <div className="stat-label">Total Staff ({report?.activeEmployees || 0} Active)</div>
          </div>
          <div className="stat-icon-wrapper" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
            <Users size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-val" style={{ color: 'var(--warning)' }}>{loading ? '-' : report?.pendingLeaveRequests || 0}</div>
            <div className="stat-label">Pending Leave Requests</div>
          </div>
          <div className="stat-icon-wrapper" style={{ background: 'var(--warning-light)', color: 'var(--warning)' }}>
            <Clock size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-val" style={{ color: 'var(--success)' }}>
              {loading ? '-' : `${report?.todayPresentCount || 0}`}
            </div>
            <div className="stat-label">Checked In Today ({report?.todayLateCount || 0} Late)</div>
          </div>
          <div className="stat-icon-wrapper" style={{ background: 'var(--success-light)', color: 'var(--success)' }}>
            <CalendarCheck size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-val" style={{ color: '#a855f7' }}>
              ${loading ? '-' : Math.round(report?.totalMonthlyPayrollBudget || 0).toLocaleString()}
            </div>
            <div className="stat-label">Est. Monthly Payroll Budget</div>
          </div>
          <div className="stat-icon-wrapper" style={{ background: 'rgba(168, 85, 247, 0.15)', color: '#a855f7' }}>
            <DollarSign size={24} />
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        {/* Pending Leave Requests Widget */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Pending Leave Approvals</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Requests awaiting admin authorization</p>
            </div>
            <Link to="/leaves" className="btn btn-secondary" style={{ fontSize: '0.8rem' }}>View All</Link>
          </div>

          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center' }}>
              <div className="spinner" style={{ margin: '0 auto', borderColor: 'var(--primary)', borderTopColor: 'transparent' }}></div>
            </div>
          ) : pendingLeaves.length === 0 ? (
            <div style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              <CheckCircle size={36} style={{ color: 'var(--success)', marginBottom: '0.5rem' }} />
              <div>No pending leave requests requiring approval!</div>
            </div>
          ) : (
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Type</th>
                    <th>Dates</th>
                    <th>Reason</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingLeaves.map((leave) => (
                    <tr key={leave.id}>
                      <td style={{ fontWeight: 600 }}>{leave.employeeName}</td>
                      <td>
                        <span style={{ background: 'rgba(245, 158, 11, 0.15)', color: 'var(--warning)', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700 }}>
                          {leave.leaveType}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.85rem' }}>{leave.startDate} to {leave.endDate}</td>
                      <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{leave.reason}</td>
                      <td>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.4rem' }}>
                          <button
                            onClick={() => handleLeaveApproval(leave.id, 'APPROVED')}
                            className="btn btn-secondary btn-icon"
                            style={{ color: 'var(--success)', borderColor: 'rgba(16, 185, 129, 0.3)' }}
                            title="Approve Leave"
                          >
                            <CheckCircle size={16} />
                          </button>
                          <button
                            onClick={() => handleLeaveApproval(leave.id, 'REJECTED')}
                            className="btn btn-danger btn-icon"
                            title="Reject Leave"
                          >
                            <XCircle size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Company Announcements Feed */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Megaphone size={20} style={{ color: 'var(--secondary)' }} />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Notice Board</h3>
            </div>
            <Link to="/announcements" className="btn btn-secondary" style={{ fontSize: '0.8rem' }}>Manage</Link>
          </div>

          {announcements.length === 0 ? (
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textAlign: 'center', padding: '2rem 0' }}>
              No active announcements.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {announcements.map((ann) => (
                <div key={ann.id} style={{ background: 'rgba(15, 23, 42, 0.5)', padding: '1rem', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--primary)' }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>{ann.title}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{ann.content}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
                    <span>By {ann.authorName}</span>
                    <span>{new Date(ann.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
