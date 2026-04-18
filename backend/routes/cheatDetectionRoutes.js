const express = require('express');
const {
  logCheatDetection,
  getCheatDetectionsByResult,
  getCheatDetectionsByExam,
  getCheatingSummary,
} = require('../controllers/cheatDetectionController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

const router = express.Router();

// Student logs cheating detection during exam
router.post('/log', protect, logCheatDetection);

// Get detections for a specific result
router.get('/result/:resultId', protect, getCheatDetectionsByResult);

// Admin: Get all detections for an exam
router.get('/exam/:examId', protect, authorize('admin'), getCheatDetectionsByExam);

// Admin: Get cheating summary for an exam
router.get('/exam/:examId/summary', protect, authorize('admin'), getCheatingSummary);

module.exports = router;
