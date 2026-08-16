import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Clock, CalendarCheck, CheckCircle2, UserCheck, AlertCircle } from 'lucide-react';
import { Toast } from '../components/Toast';

export const AttendancePage = () => {
  const { isAdmin } = useAuth();

  const [attendances, setAttendances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchAttendance();
  }, [isAdmin]);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const url = isAdmin ? '/attendance/all' : '/attendance/my';
      const res = await axiosInstance.get(url);
      setAttendances(res.data || []);
    } catch (err) {
      setToast({ message: 'Failed to fetch attendance logs', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    try {
      setActionLoading(true);
      await axiosInstance.post('/attendance/check-in');
      setToast({ message: 'Checked in successfully!', type: 'success' });
      fetchAttendance();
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
      await axiosInstance.post('/attendance/check-out');
      setToast({ message: 'Checked out successfully!', type: 'success' });
      fetchAttendance();
    } catch (err) {
      const msg = err.response?.data?.message || 'Check-out failed';
      setToast({ message: msg, type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const todayRecord = attendances.find((a) => a.date === todayStr);

  return (
    <div className="page-wrapper">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="page-header">
        <div>
          <h1 className="page-title">Attendance Tracking</h1>
          <p className="page-subtitle">
            {isAdmin ? 'View and monitor daily workforce check-ins' : 'Mark daily attendance and view historical logs'}
          </p>
        </div>

        {!isAdmin && (
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            {!todayRecord ? (
              <button onClick={handleCheckIn} className="btn btn-primary" disabled={actionLoading}>
                <Clock size={18} />
                <span>Check In Now</span>
              </button>
            ) : !todayRecord.checkOutTime ? (
              <button onClick={handleCheckOut} className="btn btn-secondary" style={{ borderColor: 'var(--primary)', color: 'var(--primary)' }} disabled={actionLoading}>
                <Clock size={18} />
                <span>Check Out</span>
              </button>
            ) : (
              <span className="status-badge status-active" style={{ padding: '0.6rem 1rem' }}>
                <CheckCircle2 size={16} /> Completed Today
              </span>
            )}
          </div>
        )}
      </div>

      <div className="card">
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <div className="spinner" style={{ margin: '0 auto', borderColor: 'var(--primary)', borderTopColor: 'transparent' }}></div>
          </div>
        ) : attendances.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            No attendance records found.
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  {isAdmin && <th>Employee</th>}
                  <th>Date</th>
                  <th>Check In Time</th>
                  <th>Check Out Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {attendances.map((att) => (
                  <tr key={att.id}>
                    {isAdmin && <td style={{ fontWeight: 600 }}>{att.employeeName}</td>}
                    <td>{att.date}</td>
                    <td style={{ color: 'var(--success)', fontWeight: 600 }}>{att.checkInTime || '-'}</td>
                    <td style={{ color: 'var(--primary)', fontWeight: 600 }}>{att.checkOutTime || '-'}</td>
                    <td>
                      <span className={`status-badge ${att.status === 'PRESENT' ? 'status-active' : att.status === 'LATE' ? 'status-inactive' : 'status-inactive'}`}>
                        {att.status}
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
