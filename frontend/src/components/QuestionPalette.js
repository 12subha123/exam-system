import React from 'react';

const QuestionPalette = ({ questionIds, answeredIds }) => {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 20 }}>
      {questionIds.map((id, index) => {
        const isAnswered = answeredIds.includes(id);
        return (
          <div
            key={id}
            style={{
              width: 32,
              height: 32,
              borderRadius: 6,
              display: 'grid',
              placeItems: 'center',
              background: isAnswered ? '#10b981' : '#d1d5db',
              color: '#111827',
              fontWeight: 700,
            }}
          >
            {index + 1}
          </div>
        );
      })}
    </div>
  );
};

export default QuestionPalette;
