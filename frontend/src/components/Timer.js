import React, { useMemo } from 'react';

const Timer = ({ seconds }) => {
  const formatted = useMemo(() => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = Math.max(seconds % 60, 0).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  }, [seconds]);

  return (
    <div style={{ padding: 16, border: '1px solid #d1d5db', borderRadius: 10, minWidth: 120, textAlign: 'center' }}>
      <p style={{ margin: 0, color: '#6b7280' }}>Time remaining</p>
      <p style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>{formatted}</p>
    </div>
  );
};

export default Timer;
