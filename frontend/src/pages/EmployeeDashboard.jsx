import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Clock, Calendar, DollarSign, Megaphone, CheckCircle2, AlertCircle, ArrowRight, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Toast } from '../components/Toast';

export const EmployeeDashboard = () => {
  const { user } = useAuth();

  const [todayAttendance, setTodayAttendance] = useState(null);
  const [myLeaves, setMyLeaves] = useState([]);
  const [myPayrolls, setMyPayrolls] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchEmployeeDashboardData();
  }, []);

  const fetchEmployeeDashboardData = async () => {
    try {
      setLoading(true);
      const [attRes, leavesRes, payrollRes, annRes] = await Promise.all([
        axiosInstance.get('/attendance/my'),
        axiosInstance.get('/leaves/my'),
        axiosInstance.get('/payrolls/my'),
        axiosInstance.get('/announcements'),
      ]);

      const attList = attRes.data || [];
      const todayStr = new Date().toISOString().split('T')[0];
      const todayRec = attList.find((a) => a.date === todayStr);

      setTodayAttendance(todayRec || null);
      setMyLeaves((leavesRes.data || []).slice(0, 4));
      setMyPayrolls((payrollRes.data || []).slice(0, 2));
      setAnnouncements((annRes.data || []).slice(0, 3));
    } catch (err) {
      console.error('Failed to load employee dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    try {
      setActionLoading(true);
      const res = await axiosInstance.post('/attendance/check-in');
      setTodayAttendance(res.data);
      setToast({ message: 'Checked in successfully for today!', type: 'success' });
    } catch (err) {
      const msg = err.response?.data?.message || 'Check-in failed';
      setToast({ message: msg, type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    try {
      setActionLoading(true);
      const res = await axiosInstance.post('/attendance/check-out');
      setTodayAttendance(res.data);
      setToast({ message: 'Checked out successfully! Have a great evening.', type: 'success' });
    } catch (err) {
      const msg = err.response?.data?.message || 'Check-out failed';
      setToast({ message: msg, type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.2rem' }}>
            <UserCheck size={18} />
            <span>EMPLOYEE WORKSPACE</span>
          </div>
          <h1 className="page-title">Welcome back, {user?.username}!</h1>
          <p className="page-subtitle">Track your attendance, leave applications, payslips, and company updates</p>
        </div>

        <Link to="/leaves?action=new" className="btn btn-primary">
          <Calendar size={18} />
          <span>Apply for Leave</span>
        </Link>
      </div>

      {/* Attendance & Summary Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Today's Check In/Out Card */}
        <div className="card" style={{ background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.9), rgba(15, 23, 42, 0.9))', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <div className="stat-icon-wrapper" style={{ background: 'var(--primary-light)', color: 'var(--primary)', width: '42px', height: '42px' }}>
              <Clock size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1rem' }}>Today's Attendance</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</div>
            </div>
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            {!todayAttendance ? (
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>You have not checked in today.</div>
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Check In:</span>
                  <span style={{ fontWeight: 700, color: 'var(--success)' }}>{todayAttendance.checkInTime}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Check Out:</span>
                  <span style={{ fontWeight: 700, color: todayAttendance.checkOutTime ? 'var(--primary)' : 'var(--text-muted)' }}>
                    {todayAttendance.checkOutTime || 'Not yet'}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div>
            {!todayAttendance ? (
              <button onClick={handleCheckIn} className="btn btn-primary" style={{ width: '100%', padding: '0.65rem' }} disabled={actionLoading}>
                {actionLoading ? <div className="spinner"></div> : 'Check In Now'}
              </button>
            ) : !todayAttendance.checkOutTime ? (
              <button onClick={handleCheckOut} className="btn btn-secondary" style={{ width: '100%', padding: '0.65rem', borderColor: 'var(--primary)', color: 'var(--primary)' }} disabled={actionLoading}>
                {actionLoading ? <div className="spinner"></div> : 'Check Out'}
              </button>
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--success)', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={16} /> Completed for Today
              </div>
            )}
          </div>
        </div>

        {/* Leave Requests Summary */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <div className="stat-icon-wrapper" style={{ background: 'var(--warning-light)', color: 'var(--warning)', width: '42px', height: '42px' }}>
              <Calendar size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1rem' }}>My Leave Tracker</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Recent applications</div>
            </div>
          </div>

          {myLeaves.length === 0 ? (
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', padding: '1rem 0' }}>No leave requests submitted yet.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {myLeaves.slice(0, 2).map((l) => (
                <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', background: 'rgba(15, 23, 42, 0.5)', padding: '0.5rem 0.75rem', borderRadius: '4px' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{l.leaveType} Leave</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{l.startDate}</div>
                  </div>
                  <span className={`status-badge ${l.status === 'APPROVED' ? 'status-active' : l.status === 'PENDING' ? 'status-inactive' : 'status-inactive'}`} style={{ fontSize: '0.7rem' }}>
                    {l.status}
                  </span>
                </div>
              ))}
            </div>
          )}
          <Link to="/leaves" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', color: 'var(--primary)', textDecoration: 'none', fontWeight: 600, marginTop: '0.75rem' }}>
            <span>Manage Leaves</span> <ArrowRight size={14} />
          </Link>
        </div>

        {/* Latest Payslip Summary */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <div className="stat-icon-wrapper" style={{ background: 'var(--success-light)', color: 'var(--success)', width: '42px', height: '42px' }}>
              <DollarSign size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1rem' }}>Latest Payslip</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Monthly statement</div>
            </div>
          </div>

          {myPayrolls.length === 0 ? (
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', padding: '1rem 0' }}>No payslips generated yet.</div>
          ) : (
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                ${myPayrolls[0].netSalary?.toLocaleString()}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                Period: {myPayrolls[0].month} {myPayrolls[0].year} ({myPayrolls[0].status})
              </div>
            </div>
          )}
          <Link to="/payroll" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', color: 'var(--primary)', textDecoration: 'none', fontWeight: 600, marginTop: '1rem' }}>
            <span>View Payslips</span> <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* Organization Announcements */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
          <Megaphone size={20} style={{ color: 'var(--secondary)' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Company Notices & Announcements</h3>
        </div>

        {announcements.length === 0 ? (
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textAlign: 'center', padding: '2rem' }}>
            No announcements posted.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
            {announcements.map((ann) => (
              <div key={ann.id} style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '1.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>{ann.title}</div>
                  <span style={{ background: ann.priority === 'HIGH' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(99, 102, 241, 0.2)', color: ann.priority === 'HIGH' ? '#f87171' : 'var(--primary)', padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 700 }}>
                    {ann.priority}
                  </span>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>{ann.content}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
                  Posted by {ann.authorName} on {new Date(ann.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
