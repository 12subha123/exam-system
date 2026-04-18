import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchExams, fetchMyResults } from '../services/api';

const Dashboard = ({ user }) => {
  const [exams, setExams] = useState([]);
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [examData, resultData] = await Promise.all([fetchExams(), fetchMyResults()]);
        setExams(examData);
        setResults(resultData);
      } catch (err) {
        setError(err.message || 'Unable to load dashboard.');
      }
    };

    loadData();
  }, []);

  return (
    <div>
      <h1>Welcome, {user.name}</h1>
      <p>Role: {user.role}</p>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <section style={{ marginTop: 24 }}>
        <h2>Available Exams</h2>
        <div style={{ display: 'grid', gap: 12 }}>
          {exams.length === 0 ? (
            <p>No active exams are available right now.</p>
          ) : (
            exams.map((exam) => (
              <div key={exam._id} style={{ padding: 16, border: '1px solid #ccc', borderRadius: 8 }}>
                <h3>{exam.title}</h3>
                <p>{exam.description}</p>
                <p>Duration: {exam.durationMinutes} minutes</p>
                <Link to={`/exams/${exam._id}`}>Take exam</Link>
              </div>
            ))
          )}
        </div>
      </section>

      <section style={{ marginTop: 40 }}>
        <h2>Your Results</h2>
        {results.length === 0 ? (
          <p>You have not submitted any exams yet.</p>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {results.map((result) => (
              <div key={result._id} style={{ padding: 16, border: '1px solid #ccc', borderRadius: 8 }}>
                <h3>{result.exam.title}</h3>
                <p>
                  Score: {result.score}/{result.maxScore}
                </p>
                <Link to={`/results/${result._id}`}>View details</Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
