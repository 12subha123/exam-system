const generateExamTemplate = (title, durationMinutes) => {
  return {
    title: title || 'New Exam',
    description: 'Created with the AI exam assistant. Add questions and publish when ready.',
    durationMinutes: durationMinutes || 30,
    questions: [],
  };
};

module.exports = { generateExamTemplate };
