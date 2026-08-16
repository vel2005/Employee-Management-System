import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { DollarSign, FileText, CheckCircle2, Play, Download } from 'lucide-react';
import { Toast } from '../components/Toast';

export const PayrollPage = () => {
  const { isAdmin } = useAuth();

  const [payrolls, setPayrolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [genLoading, setGenLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const [month, setMonth] = useState('August');
  const [year, setYear] = useState(2026);

  useEffect(() => {
    fetchPayrolls();
  }, [isAdmin]);

  const fetchPayrolls = async () => {
    try {
      setLoading(true);
      const url = isAdmin ? '/payrolls/all' : '/payrolls/my';
      const res = await axiosInstance.get(url);
      setPayrolls(res.data || []);
    } catch (err) {
      setToast({ message: 'Failed to fetch payroll records', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleBatchGenerate = async () => {
    try {
      setGenLoading(true);
      const res = await axiosInstance.post(`/payrolls/generate-all?month=${month}&year=${year}`);
      setToast({ message: `Successfully generated payrolls for ${month} ${year}!`, type: 'success' });
      fetchPayrolls();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to generate payrolls';
      setToast({ message: msg, type: 'error' });
    } finally {
      setGenLoading(false);
    }
  };

  const handleMarkAsPaid = async (id) => {
    try {
      await axiosInstance.put(`/payrolls/${id}/status?status=PAID`);
      setToast({ message: 'Payroll marked as PAID', type: 'success' });
      fetchPayrolls();
    } catch (err) {
      setToast({ message: 'Failed to update payroll status', type: 'error' });
    }
  };

  return (
    <div className="page-wrapper">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="page-header">
        <div>
          <h1 className="page-title">Payroll & Salary Statements</h1>
          <p className="page-subtitle">
            {isAdmin ? 'Generate monthly payrolls and process salary disbursements' : 'View and download your monthly salary statements'}
          </p>
        </div>

        {isAdmin && (
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <select className="form-control" style={{ width: 'auto', padding: '0.5rem' }} value={month} onChange={(e) => setMonth(e.target.value)}>
              <option value="January">January</option>
              <option value="February">February</option>
              <option value="March">March</option>
              <option value="April">April</option>
              <option value="May">May</option>
              <option value="June">June</option>
              <option value="July">July</option>
              <option value="August">August</option>
              <option value="September">September</option>
              <option value="October">October</option>
              <option value="November">November</option>
              <option value="December">December</option>
            </select>
            <input type="number" className="form-control" style={{ width: '90px', padding: '0.5rem' }} value={year} onChange={(e) => setYear(Number(e.target.value))} />
            <button onClick={handleBatchGenerate} className="btn btn-primary" disabled={genLoading}>
              {genLoading ? <div className="spinner"></div> : <><Play size={16} /><span>Run Payroll</span></>}
            </button>
          </div>
        )}
      </div>

      <div className="card">
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <div className="spinner" style={{ margin: '0 auto', borderColor: 'var(--primary)', borderTopColor: 'transparent' }}></div>
          </div>
        ) : payrolls.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            No payroll statements generated yet.
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  {isAdmin && <th>Employee</th>}
                  <th>Period</th>
                  <th>Basic Salary</th>
                  <th>Allowances (+10%)</th>
                  <th>Deductions (-5%)</th>
                  <th>Net Payout</th>
                  <th>Status</th>
                  <th>Payment Date</th>
                  {isAdmin && <th style={{ textAlign: 'right' }}>Action</th>}
                </tr>
              </thead>
              <tbody>
                {payrolls.map((p) => (
                  <tr key={p.id}>
                    {isAdmin && (
                      <td>
                        <div style={{ fontWeight: 700 }}>{p.employeeName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{p.department} • {p.designation}</div>
                      </td>
                    )}
                    <td style={{ fontWeight: 600 }}>{p.month} {p.year}</td>
                    <td>${Math.round(p.basicSalary || 0).toLocaleString()}</td>
                    <td style={{ color: 'var(--success)' }}>+${Math.round(p.allowances || 0).toLocaleString()}</td>
                    <td style={{ color: '#f87171' }}>-${Math.round(p.deductions || 0).toLocaleString()}</td>
                    <td style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--primary)' }}>
                      ${Math.round(p.netSalary || 0).toLocaleString()}
                    </td>
                    <td>
                      <span className={`status-badge ${p.status === 'PAID' ? 'status-active' : 'status-inactive'}`}>
                        {p.status}
                      </span>
                    </td>
                    <td>{p.payDate || '-'}</td>
                    {isAdmin && (
                      <td>
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                          {p.status !== 'PAID' ? (
                            <button onClick={() => handleMarkAsPaid(p.id)} className="btn btn-secondary" style={{ fontSize: '0.75rem', padding: '0.35rem 0.65rem', color: 'var(--success)' }}>
                              Mark as Paid
                            </button>
                          ) : (
                            <span style={{ fontSize: '0.75rem', color: 'var(--success)', fontWeight: 600 }}>Disbursed</span>
                          )}
                        </div>
                      </td>
                    )}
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
