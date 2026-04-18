import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchResult } from '../services/api';

const ResultPage = () => {
  const { resultId } = useParams();
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadResult = async () => {
      try {
        const data = await fetchResult(resultId);
        setResult(data);
      } catch (err) {
        setError(err.message || 'Unable to load result.');
      }
    };
    loadResult();
  }, [resultId]);

  if (error) {
    return (
      <div>
        <p style={{ color: 'red', padding: 12, background: '#fee', borderRadius: 4 }}>{error}</p>
        <Link to="/" style={{ color: '#3b82f6' }}>Back to dashboard</Link>
      </div>
    );
  }

  if (!result) {
    return <p>Loading result...</p>;
  }

  const percentage = ((result.score / result.maxScore) * 100).toFixed(1);
  const status = percentage >= 60 ? 'Pass' : 'Fail';
  const statusColor = percentage >= 60 ? '#10b981' : '#ef4444';

  return (
    <div>
      <h1>📋 Exam Result - {result.exam.title}</h1>
      {result.exam.description && <p style={{ color: '#666', marginBottom: 20 }}>{result.exam.description}</p>}

      {/* Result Summary Card */}
      <div style={{
        padding: 24,
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        borderRadius: 8,
        marginBottom: 30,
        textAlign: 'center'
      }}>
        <h2 style={{ margin: '0 0 16px 0', fontSize: 32 }}>
          {result.score}/{result.maxScore}
        </h2>
        <p style={{ margin: '0 0 12px 0', fontSize: 18, opacity: 0.9 }}>
          {percentage}%
        </p>
        <p style={{ 
          margin: 0, 
          fontSize: 20, 
          fontWeight: 700,
          padding: '8px 16px',
          background: 'rgba(255, 255, 255, 0.2)',
          borderRadius: 4,
          display: 'inline-block'
        }}>
          {status === 'Pass' ? '✓ PASSED' : '✗ FAILED'}
        </p>
        <p style={{ margin: '16px 0 0 0', opacity: 0.8, fontSize: 14 }}>
          Completed on: {new Date(result.completedAt).toLocaleString()}
        </p>
      </div>

      {/* Quick Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: 12,
        marginBottom: 30
      }}>
        <div style={{ padding: 16, background: '#f0fdf4', border: '2px solid #10b981', borderRadius: 8, textAlign: 'center' }}>
          <p style={{ margin: 0, color: '#666', fontSize: 12, fontWeight: 600 }}>CORRECT</p>
          <p style={{ margin: '8px 0 0 0', fontSize: 24, fontWeight: 700, color: '#10b981 ' }}>
            {result.answers.filter(a => a.correct).length}
          </p>
        </div>
        <div style={{ padding: 16, background: '#fef2f2', border: '2px solid #ef4444', borderRadius: 8, textAlign: 'center' }}>
          <p style={{ margin: 0, color: '#666', fontSize: 12, fontWeight: 600 }}>INCORRECT</p>
          <p style={{ margin: '8px 0 0 0', fontSize: 24, fontWeight: 700, color: '#ef4444' }}>
            {result.answers.filter(a => !a.correct).length}
          </p>
        </div>
        <div style={{ padding: 16, background: '#f5f3ff', border: '2px solid #a855f7', borderRadius: 8, textAlign: 'center' }}>
          <p style={{ margin: 0, color: '#666', fontSize: 12, fontWeight: 600 }}>ACCURACY</p>
          <p style={{ margin: '8px 0 0 0', fontSize: 24, fontWeight: 700, color: '#a855f7' }}>
            {percentage}%
          </p>
        </div>
      </div>

      {/* Exam Review */}
      <section style={{ marginBottom: 30 }}>
        <h2>📝 Exam Review</h2>
        <div style={{ display: 'grid', gap: 20 }}>
          {result.answers.map((answer, index) => (
            <div
              key={answer.question._id}
              style={{
                padding: 20,
                border: `3px solid ${answer.correct ? '#10b981' : '#ef4444'}`,
                borderRadius: 8,
                background: answer.correct ? '#f0fdf4' : '#fef2f2'
              }}
            >
              {/* Question Header */}
              <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: 16 }}>
                <div style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: answer.correct ? '#10b981' : '#ef4444',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  marginRight: 12,
                  flexShrink: 0
                }}>
                  {answer.correct ? '✓' : '✗'}
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: '0 0 4px 0', fontSize: 16, fontWeight: 600 }}>
                    Question {index + 1}
                  </h3>
                  <p style={{ margin: 0, color: '#544', fontSize: 14 }}>
                    {answer.correct ? '✓ Correct' : '✗ Incorrect'}
                  </p>
                </div>
              </div>

              {/* Question Text */}
              <p style={{ margin: '0 0 16px 0', fontSize: 15, fontWeight: 600, color: '#1f2937' }}>
                {answer.question.text}
              </p>

              {/* Options */}
              <div style={{ marginLeft: 16 }}>
                {answer.question.options.map((option, optionIndex) => {
                  const isStudentAnswer = option === answer.selectedAnswer;
                  const isCorrectAnswer = option === answer.question.answer;
                  
                  let optionStyle = {
                    padding: 12,
                    marginBottom: 8,
                    borderRadius: 6,
                    border: '1px solid #e5e7eb',
                    background: '#fff',
                    cursor: 'default',
                    display: 'flex',
                    alignItems: 'center',
                    fontSize: 14
                  };

                  if (isCorrectAnswer) {
                    optionStyle = {
                      ...optionStyle,
                      background: '#d1fae5',
                      border: '2px solid #10b981',
                      fontWeight: 600,
                      color: '#10b981'
                    };
                  }

                  if (isStudentAnswer && !isCorrectAnswer) {
                    optionStyle = {
                      ...optionStyle,
                      background: '#fee2e2',
                      border: '2px solid #ef4444',
                      fontWeight: 600,
                      color: '#ef4444'
                    };
                  }

                  return (
                    <div key={optionIndex} style={optionStyle}>
                      <span style={{ marginRight: 12, fontWeight: 700 }}>
                        {isCorrectAnswer ? '✓' : isStudentAnswer ? '✗' : '○'}
                      </span>
                      <span style={{ flex: 1 }}>{option}</span>
                      {isCorrectAnswer && <span style={{ marginLeft: 12, fontSize: 12, opacity: 0.7 }}>Correct</span>}
                      {isStudentAnswer && !isCorrectAnswer && <span style={{ marginLeft: 12, fontSize: 12, opacity: 0.7 }}>Your answer</span>}
                    </div>
                  );
                })}
              </div>

              {/* Student's Answer Info */}
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid rgba(0,0,0,0.1)', fontSize: 12, color: '#666' }}>
                {answer.selectedAnswer ? (
                  <>
                    <p style={{ margin: '0 0 4px 0' }}>
                      <strong>Your answer:</strong> {answer.selectedAnswer}
                    </p>
                    <p style={{ margin: 0 }}>
                      <strong>Points earned:</strong> {answer.pointsEarned} / {answer.question.points || 1}
                    </p>
                  </>
                ) : (
                  <p style={{ margin: 0, color: '#ef4444' }}>
                    <strong>You didn't answer this question</strong>
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Action Button */}
      <div style={{ textAlign: 'center', marginTop: 30 }}>
        <Link
          to="/"
          style={{
            padding: '12px 24px',
            background: '#3b82f6',
            color: 'white',
            textDecoration: 'none',
            borderRadius: 6,
            fontWeight: 600,
            display: 'inline-block'
          }}
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default ResultPage;
