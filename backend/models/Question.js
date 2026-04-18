const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  exam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    required: true,
  },
  text: {
    type: String,
    required: true,
  },
  options: {
    type: [String],
    required: true,
    validate: [arrayLimit, 'Question must have at least 2 options'],
  },
  answer: {
    type: String,
    required: true,
  },
  points: {
    type: Number,
    required: true,
    default: 1,
  },
});

function arrayLimit(val) {
  return val.length >= 2;
}

module.exports = mongoose.model('Question', questionSchema);
