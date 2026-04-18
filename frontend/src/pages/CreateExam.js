import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createExam } from '../services/api';

const CreateExam = ({ user }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    durationMinutes: 60
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'durationMinutes' ? parseInt(value) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      setError('Exam title is required');
      return;
    }

    try {
      setError('');
      setLoading(true);
      const response = await createExam(formData);
      navigate(`/admin/exams/${response._id}/questions`);
    } catch (err) {
      setError(err.message || 'Failed to create exam');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 600 }}>
      <h1>Create New Exam</h1>
      {error && <p style={{ color: 'red', padding: 12, background: '#fee', borderRadius: 4 }}>{error}</p>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <label style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>Exam Title *</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g., Math Basics 101"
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
          <label style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Exam description (optional)"
            rows="4"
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
          <label style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>Duration (minutes)</label>
          <input
            type="number"
            name="durationMinutes"
            value={formData.durationMinutes}
            onChange={handleChange}
            min="1"
            max="480"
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

        <div style={{ display: 'flex', gap: 12 }}>
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '10px 16px',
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
            {loading ? 'Creating...' : 'Create Exam'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin')}
            style={{
              padding: '10px 16px',
              background: '#6b7280',
              color: 'white',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
              fontSize: 14,
              fontWeight: 600
            }}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateExam;
