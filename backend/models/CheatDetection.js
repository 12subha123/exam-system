const mongoose = require('mongoose');

const cheatDetectionSchema = new mongoose.Schema({
  examId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  resultId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Result',
    required: true,
  },
  detectionType: {
    type: String,
    enum: ['multiple_faces', 'no_face', 'head_pose_unusual', 'person_left_frame', 'suspicious_movement'],
    required: true,
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium',
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  frameScreenshot: String,
  confidence: {
    type: Number,
    min: 0,
    max: 1,
  },
  details: String,
});

module.exports = mongoose.model('CheatDetection', cheatDetectionSchema);
