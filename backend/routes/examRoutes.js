const express = require('express');
const {
  createExam,
  addQuestion,
  listExams,
  getExamDetails,
  submitExam,
  getResults,
  getExamResult,
  getMyResults,
  deleteExam,
  getMyExams,
} = require('../controllers/examController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

const router = express.Router();

router.post('/', protect, authorize('admin'), createExam);
router.post('/:examId/questions', protect, authorize('admin'), addQuestion);
router.post('/:examId/submit', protect, submitExam);
router.get('/my-exams', protect, authorize('admin'), getMyExams);
router.get('/results', protect, getMyResults);
router.get('/results/:resultId', protect, getExamResult);
router.get('/', protect, listExams);
router.get('/:examId', protect, getExamDetails);
router.delete('/:examId', protect, authorize('admin'), deleteExam);

module.exports = router;
