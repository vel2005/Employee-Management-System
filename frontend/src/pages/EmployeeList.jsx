import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, Plus, Edit2, Trash2, ChevronLeft, ChevronRight, Users, UserX } from 'lucide-react';
import { Toast } from '../components/Toast';
import { EmployeeFormModal } from './EmployeeFormModal';

export const EmployeeList = () => {
  const { isAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pagination & Filtering state
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState('id');
  const [sortDir, setSortDir] = useState('asc');

  // Modal & Toast state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchEmployees();
  }, [page, pageSize, department, status, sortBy, sortDir]);

  // Handle URL query trigger e.g. /employees?action=new
  useEffect(() => {
    if (searchParams.get('action') === 'new' && isAdmin) {
      setEditingEmployee(null);
      setIsModalOpen(true);
      setSearchParams({});
    }
  }, [searchParams, isAdmin]);

  const fetchEmployees = async (overrideSearch = search) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        size: pageSize.toString(),
        sortBy,
        sortDir,
      });

      if (overrideSearch.trim()) params.append('search', overrideSearch.trim());
      if (department) params.append('department', department);
      if (status) params.append('status', status);

      const res = await axiosInstance.get(`/employees?${params.toString()}`);
      setEmployees(res.data.content || []);
      setTotalPages(res.data.totalPages || 0);
      setTotalElements(res.data.totalElements || 0);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to fetch employees list';
      setToast({ message: msg, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(0);
    fetchEmployees(search);
  };

  const handleResetFilters = () => {
    setSearch('');
    setDepartment('');
    setStatus('');
    setSortBy('id');
    setSortDir('asc');
    setPage(0);
    fetchEmployees('');
  };

  const handleOpenAddModal = () => {
    setEditingEmployee(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (emp) => {
    setEditingEmployee(emp);
    setIsModalOpen(true);
  };

  const handleSaveEmployee = async (formData) => {
    try {
      if (editingEmployee) {
        await axiosInstance.put(`/employees/${editingEmployee.id}`, formData);
        setToast({ message: `Successfully updated ${formData.name}`, type: 'success' });
      } else {
        await axiosInstance.post('/employees', formData);
        setToast({ message: `Successfully added ${formData.name}`, type: 'success' });
      }
      setIsModalOpen(false);
      fetchEmployees();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'Failed to save employee';
      setToast({ message: msg, type: 'error' });
    }
  };

  const handleDeleteEmployee = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete employee "${name}"?`)) {
      try {
        await axiosInstance.delete(`/employees/${id}`);
        setToast({ message: `Deleted ${name} successfully`, type: 'success' });
        fetchEmployees();
      } catch (err) {
        const msg = err.response?.data?.message || 'Failed to delete employee';
        setToast({ message: msg, type: 'error' });
      }
    }
  };

  return (
    <div className="page-wrapper">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="page-header">
        <div>
          <h1 className="page-title">Employee Directory</h1>
          <p className="page-subtitle">Manage, filter, and review employee records</p>
        </div>
        {isAdmin && (
          <button onClick={handleOpenAddModal} className="btn btn-primary">
            <Plus size={18} />
            <span>Add Employee</span>
          </button>
        )}
      </div>

      {/* Filter and Search Toolbar */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', alignItems: 'end' }}>
          {/* Search Box */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ fontSize: '0.8rem' }}>Search Name / Email</label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                className="form-control"
                style={{ paddingLeft: '2.2rem', fontSize: '0.85rem' }}
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            </div>
          </div>

          {/* Department Filter */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ fontSize: '0.8rem' }}>Department</label>
            <select
              className="form-control"
              style={{ fontSize: '0.85rem' }}
              value={department}
              onChange={(e) => { setDepartment(e.target.value); setPage(0); }}
            >
              <option value="">All Departments</option>
              <option value="Engineering">Engineering</option>
              <option value="Human Resources">Human Resources</option>
              <option value="Marketing">Marketing</option>
              <option value="Sales">Sales</option>
              <option value="Finance">Finance</option>
              <option value="Product">Product</option>
              <option value="Operations">Operations</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ fontSize: '0.8rem' }}>Status</label>
            <select
              className="form-control"
              style={{ fontSize: '0.85rem' }}
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(0); }}
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </select>
          </div>

          {/* Buttons */}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: '0.65rem', fontSize: '0.85rem' }}>
              Search
            </button>
            <button type="button" className="btn btn-secondary" style={{ padding: '0.65rem', fontSize: '0.85rem' }} onClick={handleResetFilters}>
              Reset
            </button>
          </div>
        </form>
      </div>

      {/* Main Table Card */}
      <div className="card">
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <div className="spinner" style={{ margin: '0 auto', borderColor: 'var(--primary)', borderTopColor: 'transparent', width: '32px', height: '32px' }}></div>
            <p style={{ marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading employees...</p>
          </div>
        ) : employees.length === 0 ? (
          <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
            <UserX size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>No Employees Found</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
              Try adjusting your search filters or add a new employee record.
            </p>
          </div>
        ) : (
          <>
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Employee Name</th>
                    <th>Contact Info</th>
                    <th>Department</th>
                    <th>Designation</th>
                    <th>Joining Date</th>
                    <th>Salary</th>
                    <th>Status</th>
                    {isAdmin && <th style={{ textAlign: 'right' }}>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {employees.map((emp) => (
                    <tr key={emp.id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{emp.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: #{emp.id}</div>
                      </td>
                      <td>
                        <div>{emp.email}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{emp.phone}</div>
                      </td>
                      <td>
                        <span style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', fontWeight: 600 }}>
                          {emp.department}
                        </span>
                      </td>
                      <td>{emp.designation}</td>
                      <td>{emp.dateOfJoining}</td>
                      <td style={{ fontWeight: 600 }}>${emp.salary?.toLocaleString()}</td>
                      <td>
                        <span className={`status-badge ${emp.status === 'ACTIVE' ? 'status-active' : 'status-inactive'}`}>
                          {emp.status}
                        </span>
                      </td>
                      {isAdmin && (
                        <td>
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                            <button
                              className="btn btn-secondary btn-icon"
                              title="Edit Employee"
                              onClick={() => handleOpenEditModal(emp)}
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              className="btn btn-danger btn-icon"
                              title="Delete Employee"
                              onClick={() => handleDeleteEmployee(emp.id, emp.name)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination controls */}
            <div className="pagination-container">
              <div className="pagination-info">
                Showing <strong>{employees.length}</strong> of <strong>{totalElements}</strong> employee records (Page {page + 1} of {totalPages || 1})
              </div>

              <div className="pagination-nav">
                <button
                  className="btn btn-secondary btn-icon"
                  disabled={page === 0}
                  onClick={() => setPage((prev) => Math.max(prev - 1, 0))}
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  className="btn btn-secondary btn-icon"
                  disabled={page >= totalPages - 1}
                  onClick={() => setPage((prev) => prev + 1)}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Employee Modal */}
      <EmployeeFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveEmployee}
        employee={editingEmployee}
      />
    </div>
  );
};
