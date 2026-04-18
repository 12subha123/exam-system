import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { addQuestion, fetchExam } from '../services/api';

const AddQuestions = ({ user }) => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [formData, setFormData] = useState({
    text: '',
    options: ['', '', '', ''],
    correctOptionIndex: 0
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadExam = async () => {
      try {
        const data = await fetchExam(examId);
        setExam(data);
      } catch (err) {
        setError('Failed to load exam');
      }
    };
    loadExam();
  }, [examId]);

  const handleQuestionChange = (e) => {
    setFormData(prev => ({
      ...prev,
      text: e.target.value
    }));
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData(prev => ({
      ...prev,
      options: newOptions
    }));
  };

  const handleCorrectOptionChange = (e) => {
    setFormData(prev => ({
      ...prev,
      correctOptionIndex: parseInt(e.target.value)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.text.trim()) {
      setError('Question text is required');
      return;
    }

    const emptyOptions = formData.options.filter(opt => !opt.trim());
    if (emptyOptions.length > 0) {
      setError('All options must be filled');
      return;
    }

    try {
      setError('');
      setLoading(true);
      await addQuestion(examId, {
        text: formData.text,
        options: formData.options,
        answer: formData.options[formData.correctOptionIndex],
        points: 1
      });
      setSuccess('Question added successfully!');
      setFormData({
        text: '',
        options: ['', '', '', ''],
        correctOptionIndex: 0
      });
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to add question');
    } finally {
      setLoading(false);
    }
  };

  if (!exam) return <p>Loading exam...</p>;

  return (
    <div style={{ maxWidth: 700 }}>
      <h1>Add Questions to: {exam.title}</h1>
      <p style={{ color: '#666', marginBottom: 20 }}>Create multiple-choice questions for this exam</p>

      {error && <p style={{ color: 'red', padding: 12, background: '#fee', borderRadius: 4 }}>{error}</p>}
      {success && <p style={{ color: 'green', padding: 12, background: '#efe', borderRadius: 4 }}>{success}</p>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div>
          <label style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>Question Text *</label>
          <textarea
            value={formData.text}
            onChange={handleQuestionChange}
            placeholder="Enter the question..."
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
            required
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: 12, fontWeight: 600 }}>Options *</label>
          {formData.options.map((option, index) => (
            <div key={index} style={{ marginBottom: 12, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <input
                type="radio"
                name="correctOption"
                value={index}
                checked={formData.correctOptionIndex === index}
                onChange={handleCorrectOptionChange}
                style={{ marginTop: 10, cursor: 'pointer' }}
              />
              <div style={{ flex: 1 }}>
                <input
                  type="text"
                  value={option}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                  placeholder={`Option ${index + 1}`}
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
            </div>
          ))}
        </div>

        <p style={{ fontSize: 12, color: '#666' }}>Select the radio button for the correct answer</p>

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
            {loading ? 'Adding...' : 'Add Question'}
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
            Done & Back
          </button>
        </div>
      </form>

      {exam.questions && exam.questions.length > 0 && (
        <section style={{ marginTop: 40 }}>
          <h2>Questions in this exam ({exam.questions.length})</h2>
          <div style={{ display: 'grid', gap: 12 }}>
            {exam.questions.map((q, index) => (
              <div key={index} style={{ padding: 12, background: '#f9fafb', borderRadius: 4, borderLeft: '3px solid #3b82f6' }}>
                <p style={{ margin: '0 0 8px 0', fontWeight: 600 }}>{index + 1}. {q.text}</p>
                <div style={{ marginLeft: 16, fontSize: 13, color: '#555' }}>
                  {q.options.map((opt, optIndex) => (
                    <p key={optIndex} style={{ margin: '4px 0' }}>
                      {opt === q.answer ? '✓ ' : '  '} {opt}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default AddQuestions;
