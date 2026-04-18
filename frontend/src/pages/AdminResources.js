import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadResource, getAdminResources, deleteResource } from '../services/api';

const AdminResources = ({ user }) => {
  const [resources, setResources] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'video',
    fileUrl: '',
    fileName: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (user.role !== 'admin') {
      navigate('/');
      return;
    }
    loadResources();
  }, [user, navigate]);

  const loadResources = async () => {
    try {
      const data = await getAdminResources();
      setResources(data);
    } catch (err) {
      setError('Failed to load resources');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      setError('Title is required');
      return;
    }

    if (!formData.fileUrl.trim()) {
      setError('File URL is required');
      return;
    }

    if (!formData.fileName.trim()) {
      setError('File name is required');
      return;
    }

    try {
      setError('');
      setLoading(true);
      await uploadResource(formData);
      setSuccess('Resource uploaded successfully!');
      setFormData({
        title: '',
        description: '',
        type: 'video',
        fileUrl: '',
        fileName: ''
      });
      loadResources();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to upload resource');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (resourceId) => {
    if (window.confirm('Are you sure you want to delete this resource?')) {
      try {
        await deleteResource(resourceId);
        setResources(resources.filter(r => r._id !== resourceId));
        setSuccess('Resource deleted successfully!');
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        setError(err.message || 'Failed to delete resource');
      }
    }
  };

  return (
    <div>
      <h1>📚 Manage Learning Resources</h1>

      {error && <p style={{ color: 'red', padding: 12, background: '#fee', borderRadius: 4, marginBottom: 20 }}>{error}</p>}
      {success && <p style={{ color: 'green', padding: 12, background: '#efe', borderRadius: 4, marginBottom: 20 }}>{success}</p>}

      {/* Upload Form */}
      <div style={{ padding: 24, background: '#f9fafb', borderRadius: 8, marginBottom: 30, border: '2px dashed #e5e7eb' }}>
        <h2 style={{ marginTop: 0 }}>Upload New Resource</h2>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g., Introduction to React"
                style={{
                  width: '100%',
                  padding: 10,
                  border: '1px solid #ddd',
                  borderRadius: 4,
                  fontSize: 14,
                  boxSizing: 'border-box'
                }}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>Type *</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: 10,
                  border: '1px solid #ddd',
                  borderRadius: 4,
                  fontSize: 14,
                  boxSizing: 'border-box'
                }}
              >
                <option value="video">📹 Video Tutorial</option>
                <option value="ppt">📊 PowerPoint</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter description (optional)"
              rows="3"
              style={{
                width: '100%',
                padding: 10,
                border: '1px solid #ddd',
                borderRadius: 4,
                fontSize: 14,
                fontFamily: 'inherit',
                boxSizing: 'border-box',
                resize: 'vertical'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>File URL *</label>
            <input
              type="url"
              name="fileUrl"
              value={formData.fileUrl}
              onChange={handleChange}
              placeholder="https://example.com/file.mp4 or https://example.com/presentation.pdf"
              style={{
                width: '100%',
                padding: 10,
                border: '1px solid #ddd',
                borderRadius: 4,
                fontSize: 14,
                boxSizing: 'border-box'
              }}
              required
            />
            <p style={{ fontSize: 12, color: '#666', margin: '6px 0 0 0' }}>
              Paste the URL to your video or PowerPoint file
            </p>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>File Name *</label>
            <input
              type="text"
              name="fileName"
              value={formData.fileName}
              onChange={handleChange}
              placeholder="e.g., react-tutorial.mp4"
              style={{
                width: '100%',
                padding: 10,
                border: '1px solid #ddd',
                borderRadius: 4,
                fontSize: 14,
                boxSizing: 'border-box'
              }}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '12px 20px',
              background: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: 4,
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1,
              fontSize: 14,
              fontWeight: 600
            }}
          >
            {loading ? 'Uploading...' : '⬆️ Upload Resource'}
          </button>
        </form>
      </div>

      {/* Resources List */}
      <section>
        <h2>📚 All Resources ({resources.length})</h2>

        {resources.length === 0 ? (
          <p style={{ padding: 20, background: '#f9fafb', borderRadius: 8, textAlign: 'center', color: '#666' }}>
            No resources uploaded yet. Start by uploading a video or PowerPoint!
          </p>
        ) : (
          <div style={{ display: 'grid', gap: 16 }}>
            {/* Videos */}
            {resources.filter(r => r.type === 'video').length > 0 && (
              <div>
                <h3 style={{ marginTop: 20, marginBottom: 12, color: '#1f2937' }}>📹 Video Tutorials</h3>
                {resources.filter(r => r.type === 'video').map(resource => (
                  <div
                    key={resource._id}
                    style={{
                      padding: 16,
                      border: '1px solid #e5e7eb',
                      borderRadius: 8,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 12,
                      background: '#fff'
                    }}
                  >
                    <div>
                      <h4 style={{ margin: '0 0 8px 0' }}>{resource.title}</h4>
                      {resource.description && <p style={{ margin: '0 0 4px 0', color: '#666', fontSize: 14 }}>{resource.description}</p>}
                      <p style={{ margin: 0, fontSize: 12, color: '#999' }}>
                        {resource.fileName} • Uploaded: {new Date(resource.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDelete(resource._id)}
                      style={{
                        padding: '8px 12px',
                        background: '#ef4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        cursor: 'pointer',
                        fontSize: 12,
                        fontWeight: 600
                      }}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* PPTs */}
            {resources.filter(r => r.type === 'ppt').length > 0 && (
              <div>
                <h3 style={{ marginTop: 20, marginBottom: 12, color: '#1f2937' }}>📊 PowerPoint Files</h3>
                {resources.filter(r => r.type === 'ppt').map(resource => (
                  <div
                    key={resource._id}
                    style={{
                      padding: 16,
                      border: '1px solid #e5e7eb',
                      borderRadius: 8,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 12,
                      background: '#fff'
                    }}
                  >
                    <div>
                      <h4 style={{ margin: '0 0 8px 0' }}>{resource.title}</h4>
                      {resource.description && <p style={{ margin: '0 0 4px 0', color: '#666', fontSize: 14 }}>{resource.description}</p>}
                      <p style={{ margin: 0, fontSize: 12, color: '#999' }}>
                        {resource.fileName} • Uploaded: {new Date(resource.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDelete(resource._id)}
                      style={{
                        padding: '8px 12px',
                        background: '#ef4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        cursor: 'pointer',
                        fontSize: 12,
                        fontWeight: 600
                      }}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminResources;
