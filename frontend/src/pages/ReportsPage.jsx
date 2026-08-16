import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { BarChart2, PieChart, Users, DollarSign, CalendarCheck, Clock, Download } from 'lucide-react';
import { Toast } from '../components/Toast';

export const ReportsPage = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/reports/summary');
      setSummary(res.data);
    } catch (err) {
      setToast({ message: 'Failed to fetch executive report', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (!summary) return;

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Category,Metric,Value\n";
    csvContent += `Employees,Total Staff,${summary.totalEmployees}\n`;
    csvContent += `Employees,Active Staff,${summary.activeEmployees}\n`;
    csvContent += `Employees,Inactive Staff,${summary.inactiveEmployees}\n`;
    csvContent += `Attendance,Today Present,${summary.todayPresentCount}\n`;
    csvContent += `Attendance,Today Late,${summary.todayLateCount}\n`;
    csvContent += `Leaves,Pending Requests,${summary.pendingLeaveRequests}\n`;
    csvContent += `Leaves,Approved Requests,${summary.approvedLeaveRequests}\n`;
    csvContent += `Payroll,Est Monthly Budget,${summary.totalMonthlyPayrollBudget}\n`;

    if (summary.departmentEmployeeCounts) {
      Object.entries(summary.departmentEmployeeCounts).forEach(([dept, count]) => {
        csvContent += `Department Staff,${dept},${count}\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Executive_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setToast({ message: 'Downloaded Executive Report CSV!', type: 'success' });
  };

  return (
    <div className="page-wrapper">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="page-header">
        <div>
          <h1 className="page-title">Executive Reports & Analytics</h1>
          <p className="page-subtitle">Comprehensive organizational breakdown and data metrics</p>
        </div>

        <button onClick={handleExportCSV} className="btn btn-primary" disabled={!summary}>
          <Download size={18} />
          <span>Export CSV Report</span>
        </button>
      </div>

      {loading ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto', borderColor: 'var(--primary)', borderTopColor: 'transparent' }}></div>
        </div>
      ) : !summary ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>No summary data available.</div>
      ) : (
        <>
          {/* Executive Overview Cards */}
          <div className="stats-grid" style={{ marginBottom: '2rem' }}>
            <div className="stat-card">
              <div>
                <div className="stat-val">{summary.totalEmployees}</div>
                <div className="stat-label">Total Organization Workforce</div>
              </div>
              <div className="stat-icon-wrapper" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                <Users size={24} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-val" style={{ color: 'var(--success)' }}>{summary.todayPresentCount}</div>
                <div className="stat-label">Today's Active Attendance</div>
              </div>
              <div className="stat-icon-wrapper" style={{ background: 'var(--success-light)', color: 'var(--success)' }}>
                <CalendarCheck size={24} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-val" style={{ color: 'var(--warning)' }}>{summary.pendingLeaveRequests}</div>
                <div className="stat-label">Pending Leave Requests</div>
              </div>
              <div className="stat-icon-wrapper" style={{ background: 'var(--warning-light)', color: 'var(--warning)' }}>
                <Clock size={24} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-val" style={{ color: '#a855f7' }}>
                  ${Math.round(summary.totalMonthlyPayrollBudget || 0).toLocaleString()}
                </div>
                <div className="stat-label">Monthly Gross Payroll Cost</div>
              </div>
              <div className="stat-icon-wrapper" style={{ background: 'rgba(168, 85, 247, 0.15)', color: '#a855f7' }}>
                <DollarSign size={24} />
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            {/* Department Employee Distribution */}
            <div className="card">
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <BarChart2 size={20} style={{ color: 'var(--primary)' }} />
                <span>Department Staff Distribution</span>
              </h3>

              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Department Name</th>
                      <th>Headcount</th>
                      <th>Percentage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(summary.departmentEmployeeCounts || {}).map(([dept, count]) => (
                      <tr key={dept}>
                        <td style={{ fontWeight: 600 }}>{dept}</td>
                        <td>{count} employees</td>
                        <td style={{ color: 'var(--primary)', fontWeight: 700 }}>
                          {Math.round((count / (summary.totalEmployees || 1)) * 100)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Department Payroll Cost Distribution */}
            <div className="card">
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <PieChart size={20} style={{ color: 'var(--secondary)' }} />
                <span>Monthly Department Payroll Breakdown</span>
              </h3>

              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Department Name</th>
                      <th>Est. Monthly Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(summary.departmentSalaryCosts || {}).map(([dept, cost]) => (
                      <tr key={dept}>
                        <td style={{ fontWeight: 600 }}>{dept}</td>
                        <td style={{ fontWeight: 800, color: 'var(--success)' }}>
                          ${Math.round(cost).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
