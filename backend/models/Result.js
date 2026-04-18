const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  question: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
    required: true,
  },
  selectedAnswer: {
    type: String,
    required: true,
  },
  correct: {
    type: Boolean,
    required: true,
  },
  pointsEarned: {
    type: Number,
    required: true,
  },
});

const resultSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  exam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    required: true,
  },
  answers: [answerSchema],
  score: {
    type: Number,
    default: 0,
  },
  maxScore: {
    type: Number,
    default: 0,
  },
  completedAt: {
    type: Date,
    default: Date.now,
  },
  cheatDetected: {
    type: Boolean,
    default: false,
  },
  cheatDetails: {
    type: {
      type: String,
      enum: ['multiple_faces', 'no_face', 'head_pose_unusual', 'person_left_frame', 'suspicious_movement'],
    },
    severity: String,
    timestamp: Date,
  },
});

module.exports = mongoose.model('Result', resultSchema);
