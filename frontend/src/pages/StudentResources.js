import React, { useEffect, useState } from 'react';
import { getResources, getResourcesByType } from '../services/api';

const StudentResources = ({ user }) => {
  const [resources, setResources] = useState([]);
  const [selectedType, setSelectedType] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadResources();
  }, []);

  const loadResources = async () => {
    try {
      setLoading(true);
      const data = await getResources();
      setResources(data);
    } catch (err) {
      setError('Failed to load resources');
    } finally {
      setLoading(false);
    }
  };

  const handleTypeFilter = async (type) => {
    setSelectedType(type);
    try {
      setLoading(true);
      if (type === 'all') {
        const data = await getResources();
        setResources(data);
      } else {
        const data = await getResourcesByType(type);
        setResources(data);
      }
    } catch (err) {
      setError('Failed to filter resources');
    } finally {
      setLoading(false);
    }
  };

  const videoResources = resources.filter(r => r.type === 'video');
  const pptResources = resources.filter(r => r.type === 'ppt');

  return (
    <div>
      <h1>📚 Learning Resources & Study Materials</h1>
      <p style={{ color: '#666', fontSize: 16, marginBottom: 24 }}>
        Prepare for your exams with these curated tutorial videos and presentations
      </p>

      {error && (
        <p style={{
          color: 'red',
          padding: 12,
          background: '#fee',
          borderRadius: 4,
          marginBottom: 20
        }}>
          {error}
        </p>
      )}

      {/* Filter Buttons */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <button
          onClick={() => handleTypeFilter('all')}
          style={{
            padding: '10px 16px',
            background: selectedType === 'all' ? '#3b82f6' : '#e5e7eb',
            color: selectedType === 'all' ? 'white' : '#1f2937',
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: 14
          }}
        >
          📂 All Resources ({resources.length})
        </button>
        <button
          onClick={() => handleTypeFilter('video')}
          style={{
            padding: '10px 16px',
            background: selectedType === 'video' ? '#3b82f6' : '#e5e7eb',
            color: selectedType === 'video' ? 'white' : '#1f2937',
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: 14
          }}
        >
          📹 Videos ({videoResources.length})
        </button>
        <button
          onClick={() => handleTypeFilter('ppt')}
          style={{
            padding: '10px 16px',
            background: selectedType === 'ppt' ? '#3b82f6' : '#e5e7eb',
            color: selectedType === 'ppt' ? 'white' : '#1f2937',
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: 14
          }}
        >
          📊 PowerPoints ({pptResources.length})
        </button>
      </div>

      {loading ? (
        <p style={{
          padding: 40,
          textAlign: 'center',
          color: '#999'
        }}>
          Loading resources...
        </p>
      ) : resources.length === 0 ? (
        <div style={{
          padding: 40,
          textAlign: 'center',
          background: '#f9fafb',
          borderRadius: 8,
          color: '#666'
        }}>
          <p style={{ fontSize: 18, marginBottom: 8 }}>📭 No resources available yet</p>
          <p style={{ fontSize: 14 }}>Your administrators will add study materials soon!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 24 }}>
          {/* Videos Section */}
          {(selectedType === 'all' || selectedType === 'video') && videoResources.length > 0 && (
            <section>
              <h2 style={{ marginTop: 0, marginBottom: 16, color: '#1f2937', display: 'flex', alignItems: 'center', gap: 8 }}>
                📹 Video Tutorials
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
                {videoResources.map(resource => (
                  <div
                    key={resource._id}
                    style={{
                      padding: 20,
                      border: '1px solid #e5e7eb',
                      borderRadius: 8,
                      background: '#fff',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)'}
                    onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)'}
                  >
                    <div style={{
                      background: '#f3f4f6',
                      borderRadius: 4,
                      padding: 40,
                      textAlign: 'center',
                      fontSize: 48
                    }}>
                      📹
                    </div>
                    <div>
                      <h3 style={{ margin: '0 0 8px 0', fontSize: 16, fontWeight: 600 }}>
                        {resource.title}
                      </h3>
                      {resource.description && (
                        <p style={{
                          margin: '0 0 12px 0',
                          fontSize: 14,
                          color: '#666',
                          lineHeight: 1.5
                        }}>
                          {resource.description}
                        </p>
                      )}
                      <p style={{
                        margin: 0,
                        fontSize: 12,
                        color: '#999'
                      }}>
                        📅 {new Date(resource.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <a
                      href={resource.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        padding: '10px 16px',
                        background: '#3b82f6',
                        color: 'white',
                        textDecoration: 'none',
                        borderRadius: 4,
                        textAlign: 'center',
                        fontWeight: 600,
                        fontSize: 14,
                        cursor: 'pointer',
                        transition: 'background 0.3s ease'
                      }}
                      onMouseEnter={(e) => e.target.style.background = '#2563eb'}
                      onMouseLeave={(e) => e.target.style.background = '#3b82f6'}
                    >
                      ▶️ Watch Video
                    </a>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* PowerPoint Section */}
          {(selectedType === 'all' || selectedType === 'ppt') && pptResources.length > 0 && (
            <section>
              <h2 style={{ marginTop: 0, marginBottom: 16, color: '#1f2937', display: 'flex', alignItems: 'center', gap: 8 }}>
                📊 PowerPoint Presentations
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
                {pptResources.map(resource => (
                  <div
                    key={resource._id}
                    style={{
                      padding: 20,
                      border: '1px solid #e5e7eb',
                      borderRadius: 8,
                      background: '#fff',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)'}
                    onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)'}
                  >
                    <div style={{
                      background: '#f3f4f6',
                      borderRadius: 4,
                      padding: 40,
                      textAlign: 'center',
                      fontSize: 48
                    }}>
                      📊
                    </div>
                    <div>
                      <h3 style={{ margin: '0 0 8px 0', fontSize: 16, fontWeight: 600 }}>
                        {resource.title}
                      </h3>
                      {resource.description && (
                        <p style={{
                          margin: '0 0 12px 0',
                          fontSize: 14,
                          color: '#666',
                          lineHeight: 1.5
                        }}>
                          {resource.description}
                        </p>
                      )}
                      <p style={{
                        margin: 0,
                        fontSize: 12,
                        color: '#999'
                      }}>
                        📅 {new Date(resource.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <a
                      href={resource.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        padding: '10px 16px',
                        background: '#f97316',
                        color: 'white',
                        textDecoration: 'none',
                        borderRadius: 4,
                        textAlign: 'center',
                        fontWeight: 600,
                        fontSize: 14,
                        cursor: 'pointer',
                        transition: 'background 0.3s ease'
                      }}
                      onMouseEnter={(e) => e.target.style.background = '#ea580c'}
                      onMouseLeave={(e) => e.target.style.background = '#f97316'}
                    >
                      📥 Download/View
                    </a>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};

export default StudentResources;
