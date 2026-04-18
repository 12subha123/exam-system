// Machine Learning based Answer Evaluation using semantic similarity
// This implements intelligent answer evaluation comparing student answers with correct answers

const stringSimilarity = require('string-similarity');

/**
 * Calculate semantic similarity between two texts
 * Uses string similarity and keyword matching
 */
const calculateSemanticalSimilarity = (studentAnswer, correctAnswer) => {
  const studentLower = studentAnswer.toLowerCase().trim();
  const correctLower = correctAnswer.toLowerCase().trim();

  // Direct string similarity
  const stringSim = stringSimilarity.compareTwoStrings(studentLower, correctLower);

  // Extract keywords (common words > 3 chars)
  const getKeywords = (text) => {
    return text
      .split(/\s+/)
      .filter(word => word.length > 3)
      .map(word => word.replace(/[^a-z0-9]/g, ''));
  };

  const studentKeywords = new Set(getKeywords(studentLower));
  const correctKeywords = new Set(getKeywords(correctLower));

  // Calculate keyword overlap
  let matchedKeywords = 0;
  correctKeywords.forEach(keyword => {
    if (studentKeywords.has(keyword)) {
      matchedKeywords++;
    }
  });

  const keywordSimilarity = correctKeywords.size > 0
    ? matchedKeywords / correctKeywords.size
    : 0;

  // Weighted combination
  const overallSimilarity = stringSim * 0.6 + keywordSimilarity * 0.4;

  return {
    overallScore: overallSimilarity,
    stringSimilarity: stringSim,
    keywordSimilarity: keywordSimilarity,
    evaluation: evaluateAnswer(overallSimilarity),
  };
};

/**
 * Evaluate answer based on similarity score
 */
const evaluateAnswer = (similarityScore) => {
  if (similarityScore >= 0.85) {
    return { status: 'correct', points: 1.0, feedback: 'Excellent answer' };
  } else if (similarityScore >= 0.70) {
    return { status: 'partially_correct', points: 0.7, feedback: 'Close, but not quite' };
  } else if (similarityScore >= 0.50) {
    return { status: 'partially_correct', points: 0.5, feedback: 'Some correct elements' };
  } else {
    return { status: 'incorrect', points: 0, feedback: 'Incorrect answer' };
  }
};

/**
 * Evaluate all answers for a submitted exam
 */
const evaluateExamAnswers = (submittedAnswers, questions) => {
  const evaluations = [];
  let totalPoints = 0;

  submittedAnswers.forEach((answer) => {
    const question = questions.find(q => q._id.toString() === answer.questionId.toString());

    if (!question) {
      evaluations.push({
        questionId: answer.questionId,
        score: 0,
        evaluation: { status: 'error', feedback: 'Question not found' },
      });
      return;
    }

    // For multiple choice questions
    if (question.options && question.options.length > 0) {
      const isCorrect = answer.answer === question.correctAnswer;
      const points = isCorrect ? 1.0 : 0;
      totalPoints += points;

      evaluations.push({
        questionId: answer.questionId,
        userAnswer: answer.answer,
        correctAnswer: question.correctAnswer,
        score: points,
        evaluation: {
          status: isCorrect ? 'correct' : 'incorrect',
          points: points,
          feedback: isCorrect ? 'Correct!' : 'Incorrect',
        },
      });
    } else if (question.questionType === 'text') {
      // For text-based questions, use semantic evaluation
      const similarity = calculateSemanticalSimilarity(
        answer.answer,
        question.correctAnswer
      );
      totalPoints += similarity.evaluation.points;

      evaluations.push({
        questionId: answer.questionId,
        userAnswer: answer.answer,
        correctAnswer: question.correctAnswer,
        score: similarity.evaluation.points,
        evaluation: similarity.evaluation,
        similarityMetrics: {
          overall: similarity.overallScore,
          string: similarity.stringSimilarity,
          keyword: similarity.keywordSimilarity,
        },
      });
    }
  });

  return {
    evaluations,
    totalPoints,
    totalQuestions: submittedAnswers.length,
    percentage: (totalPoints / submittedAnswers.length) * 100,
  };
};

module.exports = {
  calculateSemanticalSimilarity,
  evaluateAnswer,
  evaluateExamAnswers,
};
