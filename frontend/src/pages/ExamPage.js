import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchExam, submitExam, logCheatDetection } from '../services/api';
import QuestionCard from '../components/QuestionCard';
import Timer from '../components/Timer';
import ProctorOverlay from '../components/ProctorOverlay';
import { initSocket, joinExam, leaveExam, sendProgress } from '../utils/socket';

const ExamPage = ({ user }) => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [error, setError] = useState('');
  const [socketReady, setSocketReady] = useState(false);
  const [resultId, setResultId] = useState(null);
  const [showProctor, setShowProctor] = useState(true);
  const [collectedDetections, setCollectedDetections] = useState([]);

  useEffect(() => {
    initSocket();
    setSocketReady(true);
  }, []);

  useEffect(() => {
    if (!socketReady) return;
    joinExam(examId);
    return () => {
      leaveExam(examId);
    };
  }, [examId, socketReady]);

  useEffect(() => {
    const loadExam = async () => {
      try {
        const data = await fetchExam(examId);
        setExam(data.exam || data);
        setQuestions(data.questions || []);
        const durationSeconds = (data.exam?.durationMinutes || data.durationMinutes) * 60;
        setTimeLeft(durationSeconds);
      } catch (err) {
        setError(err.message || 'Unable to load exam.');
      }
    };
    loadExam();
  }, [examId]);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft((seconds) => seconds - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const selectedCount = Object.keys(answers).length;
  const totalQuestions = questions.length;

  const handleAnswer = (questionId, option) => {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
    sendProgress({ examId, userId: user.id, answered: selectedCount + 1 });
  };

  const handleCheatDetection = async (detection) => {
    console.log('Cheating detected:', detection);
    // Collect detections during exam
    setCollectedDetections(prev => [...prev, detection]);
  };

  const onSubmit = async () => {
    try {
      const answerPayload = Object.entries(answers).map(([questionId, selectedAnswer]) => ({
        questionId,
        selectedAnswer: selectedAnswer,
      }));
      const result = await submitExam(examId, answerPayload);
      setResultId(result.resultId);
      setTimeout(() => {
        navigate(`/results/${result.resultId}`);
      }, 500);
    } catch (err) {
      setError(err.message || 'Unable to submit exam.');
    }
  };

  const isComplete = timeLeft <= 0;

  const scoreSummary = useMemo(() => ({
    answered: selectedCount,
    total: totalQuestions,
  }), [selectedCount, totalQuestions]);

  if (!exam) {
    return <p>Loading exam...</p>;
  }

  return (
    <div>
      {/* Proctor Overlay with Computer Vision - Non-blocking, camera is optional */}
      {showProctor && (
        <ProctorOverlay
          examId={examId}
          resultId={resultId}
          onCheatDetected={handleCheatDetection}
        />
      )}

      <div style={{
        background: '#fef3c7',
        border: '1px solid #f59e0b',
        color: '#92400e',
        padding: 12,
        borderRadius: 6,
        marginBottom: 16,
        fontSize: 13,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <span>📹 Proctoring enabled - Camera is optional but recommended for best security</span>
        <button
          onClick={() => setShowProctor(!showProctor)}
          style={{
            padding: '6px 12px',
            background: showProctor ? '#ef4444' : '#10b981',
            color: 'white',
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer',
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          {showProctor ? '🔓 Hide' : '🔒 Show'} Proctor
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2>{exam.title}</h2>
          <p>{exam.description}</p>
        </div>
        <Timer seconds={timeLeft} />
      </div>

      <div style={{ marginBottom: 12 }}>
        <strong>Answered {scoreSummary.answered}/{scoreSummary.total}</strong>
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <div style={{ display: 'grid', gap: 20 }}>
        {questions.map((question, index) => (
          <QuestionCard
            key={question._id}
            question={question}
            index={index + 1}
            selectedAnswer={answers[question._id] || ''}
            onSelect={handleAnswer}
          />
        ))}
      </div>

      <div style={{ marginTop: 24, display: 'flex', justifyContent: 'space-between' }}>
        <button type="button" onClick={() => navigate('/')}>Back to dashboard</button>
        <button type="button" disabled={isComplete} onClick={onSubmit}>
          Submit Exam
        </button>
      </div>
    </div>
  );
};

export default ExamPage;
