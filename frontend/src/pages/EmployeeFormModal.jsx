import React, { useState, useEffect } from 'react';
import { X, User, Mail, Phone, Building2, Briefcase, Calendar, DollarSign, Activity } from 'lucide-react';

export const EmployeeFormModal = ({ isOpen, onClose, onSave, employee = null }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    department: 'Engineering',
    designation: '',
    dateOfJoining: new Date().toISOString().split('T')[0],
    salary: '',
    status: 'ACTIVE',
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (employee) {
      setFormData({
        name: employee.name || '',
        email: employee.email || '',
        phone: employee.phone || '',
        department: employee.department || 'Engineering',
        designation: employee.designation || '',
        dateOfJoining: employee.dateOfJoining || new Date().toISOString().split('T')[0],
        salary: employee.salary || '',
        status: employee.status || 'ACTIVE',
      });
    } else {
      setFormData({
        name: '',
        email: '',
        phone: '',
        department: 'Engineering',
        designation: '',
        dateOfJoining: new Date().toISOString().split('T')[0],
        salary: '',
        status: 'ACTIVE',
      });
    }
    setErrors({});
  }, [employee, isOpen]);

  if (!isOpen) return null;

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Full name is required';
    if (!formData.email.trim()) {
      errs.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errs.email = 'Invalid email format';
    }
    if (!formData.phone.trim()) {
      errs.phone = 'Phone number is required';
    } else if (!/^[+]?[0-9\s\-()]{7,20}$/.test(formData.phone)) {
      errs.phone = 'Invalid phone number format';
    }
    if (!formData.department.trim()) errs.department = 'Department is required';
    if (!formData.designation.trim()) errs.designation = 'Designation is required';
    if (!formData.dateOfJoining) errs.dateOfJoining = 'Date of joining is required';
    if (!formData.salary || isNaN(formData.salary) || Number(formData.salary) <= 0) {
      errs.salary = 'Please enter a valid positive salary';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSave({
        ...formData,
        salary: parseFloat(formData.salary),
      });
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>
            {employee ? 'Edit Employee Record' : 'Add New Employee'}
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            {/* Full Name */}
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Full Name *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  style={{ paddingLeft: '2.5rem' }}
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={handleChange}
                />
                <User size={18} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
              {errors.name && <div className="form-error">{errors.name}</div>}
            </div>

            {/* Email */}
            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  style={{ paddingLeft: '2.5rem' }}
                  placeholder="john.doe@example.com"
                  value={formData.email}
                  onChange={handleChange}
                />
                <Mail size={18} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
              {errors.email && <div className="form-error">{errors.email}</div>}
            </div>

            {/* Phone */}
            <div className="form-group">
              <label className="form-label">Phone Number *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  name="phone"
                  className="form-control"
                  style={{ paddingLeft: '2.5rem' }}
                  placeholder="+1-555-0192"
                  value={formData.phone}
                  onChange={handleChange}
                />
                <Phone size={18} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
              {errors.phone && <div className="form-error">{errors.phone}</div>}
            </div>

            {/* Department */}
            <div className="form-group">
              <label className="form-label">Department *</label>
              <div style={{ position: 'relative' }}>
                <select
                  name="department"
                  className="form-control"
                  style={{ paddingLeft: '2.5rem' }}
                  value={formData.department}
                  onChange={handleChange}
                >
                  <option value="Engineering">Engineering</option>
                  <option value="Human Resources">Human Resources</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Sales">Sales</option>
                  <option value="Finance">Finance</option>
                  <option value="Product">Product</option>
                  <option value="Operations">Operations</option>
                </select>
                <Building2 size={18} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
              {errors.department && <div className="form-error">{errors.department}</div>}
            </div>

            {/* Designation */}
            <div className="form-group">
              <label className="form-label">Designation / Title *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  name="designation"
                  className="form-control"
                  style={{ paddingLeft: '2.5rem' }}
                  placeholder="Software Engineer"
                  value={formData.designation}
                  onChange={handleChange}
                />
                <Briefcase size={18} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
              {errors.designation && <div className="form-error">{errors.designation}</div>}
            </div>

            {/* Date of Joining */}
            <div className="form-group">
              <label className="form-label">Date of Joining *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="date"
                  name="dateOfJoining"
                  className="form-control"
                  style={{ paddingLeft: '2.5rem' }}
                  value={formData.dateOfJoining}
                  onChange={handleChange}
                />
                <Calendar size={18} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
              {errors.dateOfJoining && <div className="form-error">{errors.dateOfJoining}</div>}
            </div>

            {/* Salary */}
            <div className="form-group">
              <label className="form-label">Annual Salary ($) *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="number"
                  name="salary"
                  step="500"
                  className="form-control"
                  style={{ paddingLeft: '2.5rem' }}
                  placeholder="85000"
                  value={formData.salary}
                  onChange={handleChange}
                />
                <DollarSign size={18} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
              {errors.salary && <div className="form-error">{errors.salary}</div>}
            </div>

            {/* Status */}
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Employment Status *</label>
              <div style={{ position: 'relative' }}>
                <select
                  name="status"
                  className="form-control"
                  style={{ paddingLeft: '2.5rem' }}
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
                <Activity size={18} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {employee ? 'Update Employee' : 'Save Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
