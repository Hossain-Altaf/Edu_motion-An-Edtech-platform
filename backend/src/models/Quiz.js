const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  text: { type: String, required: [true, 'Question text is required'], trim: true },
  options: {
    type: [String],
    validate: [(v) => v.length >= 2 && v.length <= 6, 'Each question needs 2 to 6 options'],
  },
  correctIndex: { type: Number, required: true, min: 0 },
});

const quizSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    title: { type: String, required: [true, 'Quiz title is required'], trim: true },
    passPercentage: { type: Number, default: 60, min: 0, max: 100 },
    questions: [questionSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Quiz', quizSchema);
