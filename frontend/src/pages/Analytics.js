import React, { useEffect, useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { fetchMyResults } from '../services/api';

const Analytics = ({ user }) => {
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadResults = async () => {
      try {
        setLoading(true);
        const data = await fetchMyResults();
        setResults(data);
        setError('');
      } catch (err) {
        setError(err.message || 'Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };

    loadResults();
  }, []);

  if (loading) return <p>Loading analytics...</p>;

  // Calculate overall statistics
  const totalExams = results.length;
  const totalQuestions = results.reduce((sum, r) => sum + (r.answers?.length || 0), 0);
  const totalCorrect = results.reduce((sum, r) => {
    const correct = r.answers?.filter(a => a.correct).length || 0;
    return sum + correct;
  }, 0);
  const totalIncorrect = totalQuestions - totalCorrect;
  const averageScore = totalExams > 0 
    ? (results.reduce((sum, r) => sum + (r.score || 0), 0) / totalExams).toFixed(2)
    : 0;

  // Data for pie chart (overall performance)
  const performanceData = [
    { name: 'Correct', value: totalCorrect, color: '#10b981' },
    { name: 'Incorrect', value: totalIncorrect, color: '#ef4444' }
  ];

  // Data for progress chart (score trend)
  const progressData = results.map((result, index) => ({
    exam: result.exam?.title || `Exam ${index + 1}`,
    score: result.score || 0,
    maxScore: result.maxScore || 0,
    percentage: ((result.score || 0) / (result.maxScore || 1) * 100).toFixed(1)
  }));

  // Data for exam performance (individual exam results)
  const examPerformanceData = results.map((result, index) => ({
    exam: result.exam?.title || `Exam ${index + 1}`,
    correct: result.answers?.filter(a => a.correct).length || 0,
    incorrect: (result.answers?.length || 0) - (result.answers?.filter(a => a.correct).length || 0)
  }));

  return (
    <div>
      <h1>📊 Your Preparation Progress</h1>
      {error && <p style={{ color: 'red', padding: 12, background: '#fee', borderRadius: 4 }}>{error}</p>}

      {/* Statistics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 30 }}>
        <div style={{ padding: 16, background: '#f0f9ff', border: '2px solid #3b82f6', borderRadius: 8 }}>
          <p style={{ margin: 0, color: '#666', fontSize: 12, fontWeight: 600 }}>TOTAL EXAMS</p>
          <p style={{ margin: '8px 0 0 0', fontSize: 28, fontWeight: 700, color: '#3b82f6' }}>{totalExams}</p>
        </div>
        <div style={{ padding: 16, background: '#f0fdf4', border: '2px solid #10b981', borderRadius: 8 }}>
          <p style={{ margin: 0, color: '#666', fontSize: 12, fontWeight: 600 }}>CORRECT ANSWERS</p>
          <p style={{ margin: '8px 0 0 0', fontSize: 28, fontWeight: 700, color: '#10b981' }}>{totalCorrect}</p>
        </div>
        <div style={{ padding: 16, background: '#fef2f2', border: '2px solid #ef4444', borderRadius: 8 }}>
          <p style={{ margin: 0, color: '#666', fontSize: 12, fontWeight: 600 }}>INCORRECT ANSWERS</p>
          <p style={{ margin: '8px 0 0 0', fontSize: 28, fontWeight: 700, color: '#ef4444' }}>{totalIncorrect}</p>
        </div>
        <div style={{ padding: 16, background: '#f5f3ff', border: '2px solid #a855f7', borderRadius: 8 }}>
          <p style={{ margin: 0, color: '#666', fontSize: 12, fontWeight: 600 }}>AVERAGE SCORE</p>
          <p style={{ margin: '8px 0 0 0', fontSize: 28, fontWeight: 700, color: '#a855f7' }}>{averageScore}</p>
        </div>
      </div>

      {totalExams === 0 ? (
        <p style={{ padding: 20, background: '#f9fafb', borderRadius: 8, textAlign: 'center', color: '#666' }}>
          No exams completed yet. Take some exams to see your progress! 📚
        </p>
      ) : (
        <>
          {/* Overall Performance Pie Chart */}
          <section style={{ marginBottom: 40, padding: 20, background: '#f9fafb', borderRadius: 8 }}>
            <h2>Overall Performance</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={performanceData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {performanceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value} answers`} />
              </PieChart>
            </ResponsiveContainer>
          </section>

          {/* Score Progress Line Chart */}
          <section style={{ marginBottom: 40, padding: 20, background: '#f9fafb', borderRadius: 8 }}>
            <h2>Score Progress Trend</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={progressData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="exam" angle={-45} textAnchor="end" height={100} />
                <YAxis label={{ value: 'Score', angle: -90, position: 'insideLeft' }} />
                <Tooltip 
                  formatter={(value) => value.toFixed(2)}
                  labelFormatter={(label) => `Score: ${label}`}
                />
                <Legend />
                <Line type="monotone" dataKey="score" stroke="#3b82f6" dot={{ fill: '#3b82f6', r: 5 }} name="Your Score" />
                <Line type="monotone" dataKey="maxScore" stroke="#10b981" dot={{ fill: '#10b981', r: 5 }} name="Max Score" strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
          </section>

          {/* Exam-wise Performance Bar Chart */}
          <section style={{ padding: 20, background: '#f9fafb', borderRadius: 8 }}>
            <h2>Exam-wise Question Performance</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={examPerformanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="exam" angle={-45} textAnchor="end" height={100} />
                <YAxis label={{ value: 'Number of Questions', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="correct" stackId="a" fill="#10b981" name="Correct" />
                <Bar dataKey="incorrect" stackId="a" fill="#ef4444" name="Incorrect" />
              </BarChart>
            </ResponsiveContainer>
          </section>

          {/* Detailed Results Table */}
          <section style={{ marginTop: 40, padding: 20, background: '#f9fafb', borderRadius: 8 }}>
            <h2>Detailed Results</h2>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#e5e7eb' }}>
                    <th style={{ padding: 12, textAlign: 'left', borderBottom: '2px solid #d1d5db' }}>Exam Name</th>
                    <th style={{ padding: 12, textAlign: 'center', borderBottom: '2px solid #d1d5db' }}>Score</th>
                    <th style={{ padding: 12, textAlign: 'center', borderBottom: '2px solid #d1d5db' }}>Max Score</th>
                    <th style={{ padding: 12, textAlign: 'center', borderBottom: '2px solid #d1d5db' }}>Percentage</th>
                    <th style={{ padding: 12, textAlign: 'center', borderBottom: '2px solid #d1d5db' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((result, index) => {
                    const percentage = ((result.score || 0) / (result.maxScore || 1) * 100).toFixed(1);
                    const status = percentage >= 60 ? '✓ Pass' : '✗ Fail';
                    const statusColor = percentage >= 60 ? '#10b981' : '#ef4444';
                    
                    return (
                      <tr key={index} style={{ borderBottom: '1px solid #e5e7eb' }}>
                        <td style={{ padding: 12 }}>{result.exam?.title || `Exam ${index + 1}`}</td>
                        <td style={{ padding: 12, textAlign: 'center' }}>{result.score}</td>
                        <td style={{ padding: 12, textAlign: 'center' }}>{result.maxScore}</td>
                        <td style={{ padding: 12, textAlign: 'center', fontWeight: 600 }}>{percentage}%</td>
                        <td style={{ padding: 12, textAlign: 'center', color: statusColor, fontWeight: 600 }}>{status}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default Analytics;
