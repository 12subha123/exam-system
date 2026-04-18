import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCheatingSummary, fetchAdminExams } from '../services/api';

/**
 * Cheating Report Component
 * Admin dashboard to view cheating detection incidents
 */
const CheatingReport = ({ user }) => {
  const [exams, setExams] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState(null);
  const [cheatingSummary, setCheatingSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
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
      const data = await fetchAdminExams();
      setExams(data);
      if (data.length > 0) {
        setSelectedExamId(data[0]._id);
      }
    } catch (err) {
      setError('Failed to load exams');
    }
  };

  useEffect(() => {
    if (selectedExamId) {
      loadCheatingSummary();
    }
  }, [selectedExamId]);

  const loadCheatingSummary = async () => {
    try {
      setLoading(true);
      const data = await getCheatingSummary(selectedExamId);
      setCheatingSummary(data);
      setError('');
    } catch (err) {
      setError('Failed to load cheating report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>🚨 Cheating Detection Report</h1>

      {error && <p style={{ color: 'red', padding: 12, background: '#fee', borderRadius: 4, marginBottom: 20 }}>{error}</p>}

      {/* Exam Selector */}
      <div style={{ marginBottom: 24 }}>
        <label style={{ fontWeight: 600, marginRight: 12 }}>Select Exam:</label>
        <select
          value={selectedExamId || ''}
          onChange={(e) => setSelectedExamId(e.target.value)}
          style={{
            padding: 10,
            border: '1px solid #ddd',
            borderRadius: 4,
            fontSize: 14,
          }}
        >
          <option value="">-- Choose an exam --</option>
          {exams.map(exam => (
            <option key={exam._id} value={exam._id}>
              {exam.title}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p>Loading report...</p>
      ) : cheatingSummary ? (
        <div style={{ display: 'grid', gap: 24 }}>
          {/* Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16 }}>
            <div style={{
              padding: 20,
              background: cheatingSummary.totalCheatingCases > 0 ? '#fee' : '#efe',
              borderRadius: 8,
              border: `2px solid ${cheatingSummary.totalCheatingCases > 0 ? '#ef4444' : '#10b981'}`,
            }}>
              <p style={{ margin: '0 0 8px 0', fontSize: 14, color: '#666' }}>Total Cheating Cases</p>
              <h2 style={{ margin: 0, fontSize: 32, color: cheatingSummary.totalCheatingCases > 0 ? '#ef4444' : '#10b981' }}>
                {cheatingSummary.totalCheatingCases}
              </h2>
            </div>

            <div style={{
              padding: 20,
              background: '#f0f9ff',
              borderRadius: 8,
              border: '2px solid #3b82f6',
            }}>
              <p style={{ margin: '0 0 8px 0', fontSize: 14, color: '#666' }}>Students Flagged</p>
              <h2 style={{ margin: 0, fontSize: 32, color: '#3b82f6' }}>
                {cheatingSummary.affectedStudents?.length || 0}
              </h2>
            </div>
          </div>

          {/* Detection Breakdown */}
          <div style={{
            padding: 20,
            border: '1px solid #e5e7eb',
            borderRadius: 8,
            background: '#f9fafb',
          }}>
            <h3 style={{ marginTop: 0 }}>Detection Breakdown</h3>
            {cheatingSummary.detectionBreakdown?.length > 0 ? (
              <div style={{ display: 'grid', gap: 12 }}>
                {cheatingSummary.detectionBreakdown.map((detection, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: 12,
                      background: 'white',
                      borderRadius: 6,
                      border: '1px solid #e5e7eb',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>
                      {detection._id === 'multiple_faces' && '👥 Multiple Faces'}
                      {detection._id === 'no_face' && '❌ No Face Detected'}
                      {detection._id === 'head_pose_unusual' && '🔄 Unusual Head Pose'}
                      {detection._id === 'person_left_frame' && '🚶 Person Left Frame'}
                      {detection._id === 'suspicious_movement' && '⚡ Suspicious Movement'}
                    </span>
                    <span style={{
                      background: '#ef4444',
                      color: 'white',
                      padding: '4px 12px',
                      borderRadius: 20,
                      fontWeight: 600,
                      fontSize: 12,
                    }}>
                      {detection.count}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#666', marginBottom: 0 }}>No detections recorded</p>
            )}
          </div>

          {/* Affected Students */}
          {cheatingSummary.affectedStudents?.length > 0 && (
            <div style={{
              padding: 20,
              border: '1px solid #e5e7eb',
              borderRadius: 8,
              background: '#fff5f5',
            }}>
              <h3 style={{ marginTop: 0, color: '#ef4444' }}>⚠️ Students with Cheating Flags</h3>
              <div style={{ display: 'grid', gap: 8 }}>
                {cheatingSummary.affectedStudents.map((student, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: 12,
                      background: 'white',
                      borderRadius: 6,
                      border: '1px solid #fecaca',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <p style={{ margin: 0, fontWeight: 600 }}>{student.name}</p>
                      <p style={{ margin: '4px 0 0 0', fontSize: 12, color: '#999' }}>ID: {student.userId}</p>
                    </div>
                    <span style={{ background: '#ef4444', color: 'white', padding: '4px 8px', borderRadius: 4, fontSize: 12 }}>
                      🚩 Flagged
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <p>Select an exam to view the cheating report.</p>
      )}
    </div>
  );
};

export default CheatingReport;
