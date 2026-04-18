import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchAdminExams, deleteExam } from '../services/api';

const AdminDashboard = ({ user }) => {
  const [exams, setExams] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (user.role !== 'admin') {
      navigate('/');
      return;
    }
    loadExams();
  }, [user, navigate]);

  const loadExams = async () => {
    try {
      setLoading(true);
      const data = await fetchAdminExams();
      setExams(data);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load exams');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (examId) => {
    if (window.confirm('Are you sure you want to delete this exam?')) {
      try {
        await deleteExam(examId);
        setExams(exams.filter(exam => exam._id !== examId));
      } catch (err) {
        setError(err.message || 'Failed to delete exam');
      }
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <h1>Admin Panel - Exam Management</h1>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <div style={{ marginBottom: 24, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Link 
          to="/admin/create-exam" 
          style={{
            padding: '10px 16px',
            background: '#10b981',
            color: 'white',
            textDecoration: 'none',
            borderRadius: 6,
            display: 'inline-block',
            cursor: 'pointer'
          }}
        >
          + Create New Exam
        </Link>
        <Link 
          to="/admin/resources" 
          style={{
            padding: '10px 16px',
            background: '#f97316',
            color: 'white',
            textDecoration: 'none',
            borderRadius: 6,
            display: 'inline-block',
            cursor: 'pointer'
          }}
        >
          📚 Manage Learning Resources
        </Link>
        <Link 
          to="/admin/cheating-report" 
          style={{
            padding: '10px 16px',
            background: '#ef4444',
            color: 'white',
            textDecoration: 'none',
            borderRadius: 6,
            display: 'inline-block',
            cursor: 'pointer'
          }}
        >
          🚨 Cheating Report
        </Link>
      </div>

      <section>
        <h2>Your Exams</h2>
        {exams.length === 0 ? (
          <p>No exams created yet.</p>
        ) : (
          <div style={{ display: 'grid', gap: 16 }}>
            {exams.map((exam) => (
              <div 
                key={exam._id} 
                style={{ 
                  padding: 16, 
                  border: '1px solid #e5e7eb', 
                  borderRadius: 8,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <h3 style={{ margin: '0 0 8px 0' }}>{exam.title}</h3>
                  <p style={{ margin: '0 0 4px 0', color: '#666' }}>{exam.description}</p>
                  <p style={{ margin: '0', fontSize: 14, color: '#999' }}>
                    Duration: {exam.durationMinutes} minutes | Questions: {exam.questions.length}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Link
                    to={`/admin/exams/${exam._id}/questions`}
                    style={{
                      padding: '8px 12px',
                      background: '#3b82f6',
                      color: 'white',
                      textDecoration: 'none',
                      borderRadius: 4,
                      fontSize: 14,
                      cursor: 'pointer'
                    }}
                  >
                    Add Questions
                  </Link>
                  <button
                    onClick={() => handleDelete(exam._id)}
                    style={{
                      padding: '8px 12px',
                      background: '#ef4444',
                      color: 'white',
                      border: 'none',
                      borderRadius: 4,
                      fontSize: 14,
                      cursor: 'pointer'
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminDashboard;
