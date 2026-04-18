import React from 'react';

const QuestionCard = ({ question, index, selectedAnswer, onSelect }) => {
  return (
    <div style={{ border: '1px solid #d1d5db', borderRadius: 10, padding: 18, background: '#fff' }}>
      <div style={{ marginBottom: 12 }}>
        <strong>{index}. {question.text}</strong>
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        {question.options.map((option) => (
          <label key={option} style={{ display: 'block', cursor: 'pointer' }}>
            <input
              type="radio"
              name={question._id}
              value={option}
              checked={selectedAnswer === option}
              onChange={() => onSelect(question._id, option)}
              style={{ marginRight: 8 }}
            />
            {option}
          </label>
        ))}
      </div>
    </div>
  );
};

export default QuestionCard;
