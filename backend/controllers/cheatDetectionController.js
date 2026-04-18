const CheatDetection = require('../models/CheatDetection');
const Result = require('../models/Result');
const mongoose = require('mongoose');

/**
 * Log a cheating detection event
 */
const logCheatDetection = async (req, res, next) => {
  try {
    const { examId, resultId, detectionType, severity = 'medium', confidence, details, frameScreenshot } = req.body;

    if (!examId || !resultId || !detectionType) {
      return res.status(400).json({ message: 'examId, resultId, and detectionType are required.' });
    }

    if (!['multiple_faces', 'no_face', 'head_pose_unusual', 'person_left_frame', 'suspicious_movement'].includes(detectionType)) {
      return res.status(400).json({ message: 'Invalid detectionType.' });
    }

    const detection = await CheatDetection.create({
      examId,
      userId: req.user._id,
      resultId,
      detectionType,
      severity,
      confidence: confidence || 0,
      details: details || '',
      frameScreenshot: frameScreenshot || null,
      timestamp: new Date(),
    });

    // Update result with cheating flag
    await Result.findByIdAndUpdate(resultId, {
      cheatDetected: true,
      cheatDetails: {
        type: detectionType,
        severity,
        timestamp: new Date(),
      }
    });

    res.status(201).json(detection);
  } catch (error) {
    next(error);
  }
};

/**
 * Get cheating detection records for an exam result
 */
const getCheatDetectionsByResult = async (req, res, next) => {
  try {
    const { resultId } = req.params;

    const detections = await CheatDetection.find({ resultId })
      .populate('examId', 'title')
      .populate('userId', 'name email')
      .sort({ timestamp: -1 });

    res.json(detections);
  } catch (error) {
    next(error);
  }
};

/**
 * Get all cheating detections for an exam (admin view)
 */
const getCheatDetectionsByExam = async (req, res, next) => {
  try {
    const { examId } = req.params;

    const detections = await CheatDetection.find({ examId })
      .populate('userId', 'name email')
      .populate('resultId', 'score')
      .sort({ timestamp: -1 });

    res.json(detections);
  } catch (error) {
    next(error);
  }
};

/**
 * Get cheating summary for admin dashboard
 */
const getCheatingSummary = async (req, res, next) => {
  try {
    const { examId } = req.params;

    const results = await Result.find({ examId: new mongoose.Types.ObjectId(examId), cheatDetected: true })
      .populate('user', 'name email');

    const detectionStats = await CheatDetection.aggregate([
      { $match: { examId: new mongoose.Types.ObjectId(examId) } },
      {
        $group: {
          _id: '$detectionType',
          count: { $sum: 1 },
        }
      }
    ]);

    res.json({
      totalCheatingCases: results.length,
      affectedStudents: results.map(r => ({ userId: r.user._id, name: r.user.name })),
      detectionBreakdown: detectionStats,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  logCheatDetection,
  getCheatDetectionsByResult,
  getCheatDetectionsByExam,
  getCheatingSummary,
};
