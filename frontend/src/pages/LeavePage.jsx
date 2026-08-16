import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Calendar, Plus, CheckCircle, XCircle, Clock, FileText, X } from 'lucide-react';
import { Toast } from '../components/Toast';

export const LeavePage = () => {
  const { isAdmin } = useAuth();

  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    leaveType: 'CASUAL',
    startDate: '',
    endDate: '',
    reason: '',
  });

  useEffect(() => {
    fetchLeaves();
  }, [isAdmin]);

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const url = isAdmin ? '/leaves/all' : '/leaves/my';
      const res = await axiosInstance.get(url);
      setLeaves(res.data || []);
    } catch (err) {
      setToast({ message: 'Failed to fetch leave requests', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post('/leaves', formData);
      setToast({ message: 'Leave application submitted successfully!', type: 'success' });
      setIsApplyModalOpen(false);
      setFormData({ leaveType: 'CASUAL', startDate: '', endDate: '', reason: '' });
      fetchLeaves();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to submit leave application';
      setToast({ message: msg, type: 'error' });
    }
  };

  const handleApproval = async (id, status) => {
    const adminComment = window.prompt(`Enter optional comment for ${status.toLowerCase()} status:`);
    try {
      await axiosInstance.put(`/leaves/${id}/approval`, { status, adminComment });
      setToast({ message: `Leave request ${status.toLowerCase()}!`, type: 'success' });
      fetchLeaves();
    } catch (err) {
      setToast({ message: 'Failed to update leave status', type: 'error' });
    }
  };

  return (
    <div className="page-wrapper">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="page-header">
        <div>
          <h1 className="page-title">Leave Management</h1>
          <p className="page-subtitle">
            {isAdmin ? 'Review, approve, or reject employee leave applications' : 'Apply for time off and track your request statuses'}
          </p>
        </div>

        {!isAdmin && (
          <button onClick={() => setIsApplyModalOpen(true)} className="btn btn-primary">
            <Plus size={18} />
            <span>Apply for Leave</span>
          </button>
        )}
      </div>

      <div className="card">
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <div className="spinner" style={{ margin: '0 auto', borderColor: 'var(--primary)', borderTopColor: 'transparent' }}></div>
          </div>
        ) : leaves.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            No leave records found.
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  {isAdmin && <th>Employee</th>}
                  <th>Leave Type</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Admin Comment</th>
                  {isAdmin && <th style={{ textAlign: 'right' }}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {leaves.map((l) => (
                  <tr key={l.id}>
                    {isAdmin && <td style={{ fontWeight: 600 }}>{l.employeeName}</td>}
                    <td>
                      <span style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary)', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700 }}>
                        {l.leaveType}
                      </span>
                    </td>
                    <td>{l.startDate}</td>
                    <td>{l.endDate}</td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{l.reason}</td>
                    <td>
                      <span className={`status-badge ${l.status === 'APPROVED' ? 'status-active' : l.status === 'PENDING' ? 'status-inactive' : 'status-inactive'}`}>
                        {l.status}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{l.adminComment || '-'}</td>
                    {isAdmin && (
                      <td>
                        {l.status === 'PENDING' ? (
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.4rem' }}>
                            <button
                              onClick={() => handleApproval(l.id, 'APPROVED')}
                              className="btn btn-secondary btn-icon"
                              style={{ color: 'var(--success)' }}
                              title="Approve Leave"
                            >
                              <CheckCircle size={16} />
                            </button>
                            <button
                              onClick={() => handleApproval(l.id, 'REJECTED')}
                              className="btn btn-danger btn-icon"
                              title="Reject Leave"
                            >
                              <XCircle size={16} />
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Processed</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Apply Leave Modal */}
      {isApplyModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Submit Leave Application</h2>
              <button onClick={() => setIsApplyModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleApplyLeave}>
              <div className="form-group">
                <label className="form-label">Leave Type *</label>
                <select
                  className="form-control"
                  value={formData.leaveType}
                  onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}
                >
                  <option value="CASUAL">CASUAL LEAVE</option>
                  <option value="SICK">SICK LEAVE</option>
                  <option value="ANNUAL">ANNUAL VACATION</option>
                  <option value="UNPAID">UNPAID LEAVE</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Start Date *</label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">End Date *</label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Reason for Leave *</label>
                <textarea
                  className="form-control"
                  rows={3}
                  placeholder="Provide brief details..."
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsApplyModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
