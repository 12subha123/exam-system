const Exam = require('../models/Exam');
const Question = require('../models/Question');
const Result = require('../models/Result');

const createExam = async (req, res, next) => {
  try {
    const { title, description, durationMinutes, isActive } = req.body;

    if (!title || !durationMinutes) {
      return res.status(400).json({ message: 'Title and duration are required.' });
    }

    const exam = await Exam.create({
      title,
      description: description || '',
      durationMinutes,
      isActive: isActive !== false,
      creator: req.user._id,
    });

    res.status(201).json(exam);
  } catch (error) {
    next(error);
  }
};

const addQuestion = async (req, res, next) => {
  try {
    const { examId } = req.params;
    const { text, options, answer, points } = req.body;

    if (!text || !Array.isArray(options) || options.length < 2 || !answer) {
      return res.status(400).json({ message: 'Question text, options, and answer are required.' });
    }

    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found.' });
    }

    const question = await Question.create({
      exam: exam._id,
      text,
      options,
      answer,
      points: points || 1,
    });

    res.status(201).json(question);
  } catch (error) {
    next(error);
  }
};

const listExams = async (req, res, next) => {
  try {
    const exams = await Exam.find({ isActive: true }).select('-__v');
    res.json(exams);
  } catch (error) {
    next(error);
  }
};

const getExamDetails = async (req, res, next) => {
  try {
    const { examId } = req.params;
    const exam = await Exam.findById(examId).select('-__v');
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found.' });
    }

    const questions = await Question.find({ exam: exam._id }).select('-answer -__v');
    res.json({ exam, questions });
  } catch (error) {
    next(error);
  }
};

const submitExam = async (req, res, next) => {
  try {
    const { examId } = req.params;
    const { answers } = req.body;

    console.log('Submit exam called:', { examId, answersCount: answers?.length });

    if (!Array.isArray(answers)) {
      console.warn('Invalid answers format:', typeof answers);
      return res.status(400).json({ message: 'Answers payload must be an array.' });
    }

    const exam = await Exam.findById(examId);
    if (!exam) {
      console.warn('Exam not found:', examId);
      return res.status(404).json({ message: 'Exam not found.' });
    }
    if (!exam.isActive) {
      console.warn('Exam not active:', examId);
      return res.status(404).json({ message: 'Exam not active.' });
    }

    const questions = await Question.find({ exam: exam._id });
    console.log('Questions found:', questions.length);
    
    let score = 0;

    const resultAnswers = questions.map((question) => {
      const qId = question._id.toString();
      const studentAnswer = answers.find(a => String(a.questionId) === qId);
      const selectedAnswer = studentAnswer?.selectedAnswer || '';
      const correct = selectedAnswer === question.answer;
      const pointsEarned = correct ? question.points : 0;
      score += pointsEarned;

      return {
        question: question._id,
        selectedAnswer,
        correct,
        pointsEarned,
      };
    });

    console.log('Attempting to create result:', { userId: req.user._id, examId, score });

    const result = await Result.create({
      user: req.user._id,
      exam: exam._id,
      answers: resultAnswers,
      score,
      maxScore: questions.length,
      cheatDetected: false,
    });

    console.log('Result created successfully:', result._id);
    res.status(201).json({ resultId: result._id, score, maxScore: questions.length });
  } catch (error) {
    console.error('Submit exam error - Full Details:', {
      message: error.message,
      code: error.code,
      name: error.name,
      stack: error.stack,
      errors: error.errors,
    });
    next(error);
  }
};

const getMyResults = async (req, res, next) => {
  try {
    const results = await Result.find({ user: req.user._id })
      .populate('exam', 'title durationMinutes')
      .select('-answers.__v -__v');
    res.json(results);
  } catch (error) {
    next(error);
  }
};

const getExamResult = async (req, res, next) => {
  try {
    const { resultId } = req.params;
    const result = await Result.findById(resultId)
      .populate('exam', 'title description durationMinutes')
      .populate('answers.question', 'text options answer points');

    if (!result) {
      return res.status(404).json({ message: 'Result not found.' });
    }

    if (String(result.user) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};

const deleteExam = async (req, res, next) => {
  try {
    const { examId } = req.params;
    
    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found.' });
    }

    if (String(exam.creator) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only delete your own exams.' });
    }

    await Question.deleteMany({ exam: examId });
    await Result.deleteMany({ exam: examId });
    await Exam.findByIdAndDelete(examId);

    res.json({ message: 'Exam deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const getMyExams = async (req, res, next) => {
  try {
    const exams = await Exam.find({ creator: req.user._id }).select('-__v');
    
    const examsWithQuestions = await Promise.all(
      exams.map(async (exam) => {
        const questions = await Question.find({ exam: exam._id }).select('-answer -__v');
        return {
          ...exam.toObject(),
          questions
        };
      })
    );

    res.json(examsWithQuestions);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createExam,
  addQuestion,
  listExams,
  getExamDetails,
  submitExam,
  getMyResults,
  getExamResult,
  deleteExam,
  getMyExams,
};
