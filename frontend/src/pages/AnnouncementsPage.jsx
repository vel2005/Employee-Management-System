import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Megaphone, Plus, Trash2, X } from 'lucide-react';
import { Toast } from '../components/Toast';

export const AnnouncementsPage = () => {
  const { isAdmin, user } = useAuth();

  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    priority: 'MEDIUM',
  });

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/announcements');
      setAnnouncements(res.data || []);
    } catch (err) {
      setToast({ message: 'Failed to fetch announcements', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post('/announcements', formData);
      setToast({ message: 'Announcement posted successfully!', type: 'success' });
      setIsPostModalOpen(false);
      setFormData({ title: '', content: '', priority: 'MEDIUM' });
      fetchAnnouncements();
    } catch (err) {
      setToast({ message: 'Failed to post announcement', type: 'error' });
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    if (window.confirm('Are you sure you want to delete this announcement?')) {
      try {
        await axiosInstance.delete(`/announcements/${id}`);
        setToast({ message: 'Announcement deleted', type: 'success' });
        fetchAnnouncements();
      } catch (err) {
        setToast({ message: 'Failed to delete announcement', type: 'error' });
      }
    }
  };

  return (
    <div className="page-wrapper">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="page-header">
        <div>
          <h1 className="page-title">Company Announcements</h1>
          <p className="page-subtitle">Official organization updates, news, and notifications</p>
        </div>

        {isAdmin && (
          <button onClick={() => setIsPostModalOpen(true)} className="btn btn-primary">
            <Plus size={18} />
            <span>Post Announcement</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto', borderColor: 'var(--primary)', borderTopColor: 'transparent' }}></div>
        </div>
      ) : announcements.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          No announcements available.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {announcements.map((ann) => (
            <div key={ann.id} className="card" style={{ borderLeft: ann.priority === 'HIGH' ? '4px solid #ef4444' : '4px solid var(--primary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>{ann.title}</h3>
                    <span style={{ background: ann.priority === 'HIGH' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(99, 102, 241, 0.2)', color: ann.priority === 'HIGH' ? '#f87171' : 'var(--primary)', padding: '0.15rem 0.6rem', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 700 }}>
                      {ann.priority} PRIORITY
                    </span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                    Posted by <strong>{ann.authorName}</strong> on {new Date(ann.createdAt).toLocaleString()}
                  </div>
                </div>

                {isAdmin && (
                  <button onClick={() => handleDeleteAnnouncement(ann.id)} className="btn btn-danger btn-icon" title="Delete Announcement">
                    <Trash2 size={16} />
                  </button>
                )}
              </div>

              <div style={{ marginTop: '1rem', fontSize: '0.925rem', color: 'var(--text-primary)', lineHeight: '1.6', whiteSpace: 'pre-line' }}>
                {ann.content}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Post Modal */}
      {isPostModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Post Organization Announcement</h2>
              <button onClick={() => setIsPostModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handlePostAnnouncement}>
              <div className="form-group">
                <label className="form-label">Announcement Title *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Q3 Townhall Meeting Scheduled"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Priority Level *</label>
                <select
                  className="form-control"
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                >
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Announcement Content *</label>
                <textarea
                  className="form-control"
                  rows={5}
                  placeholder="Write the notice details..."
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsPostModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Publish Announcement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
