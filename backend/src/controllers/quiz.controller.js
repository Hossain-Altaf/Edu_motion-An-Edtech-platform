const Quiz = require('../models/Quiz');
const Submission = require('../models/Submission');
const Enrollment = require('../models/Enrollment');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const ownCourse = require('../utils/ownership');

const validateQuestions = (questions) => {
  if (!Array.isArray(questions) || !questions.length) throw httpError(400, 'Add at least one question');
  questions.forEach((q, i) => {
    if (!q.text || !Array.isArray(q.options) || q.options.length < 2) {
      throw httpError(400, `Question ${i + 1} needs text and at least 2 options`);
    }
    if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex >= q.options.length) {
      throw httpError(400, `Question ${i + 1} needs a correct answer`);
    }
  });
};

const loadQuiz = async (id) => {
  const quiz = await Quiz.findById(id);
  if (!quiz) throw httpError(404, 'Quiz not found');
  return quiz;
};

// POST /api/courses/:courseId/quizzes
exports.createQuiz = asyncHandler(async (req, res) => {
  await ownCourse(req.params.courseId, req.user);
  validateQuestions(req.body.questions);
  const quiz = await Quiz.create({
    course: req.params.courseId, title: req.body.title,
    passPercentage: req.body.passPercentage, questions: req.body.questions,
  });
  res.status(201).json({ quiz });
});

// GET /api/courses/:courseId/quizzes — instructor view with answers
exports.listCourseQuizzes = asyncHandler(async (req, res) => {
  await ownCourse(req.params.courseId, req.user);
  res.json({ quizzes: await Quiz.find({ course: req.params.courseId }).sort('createdAt') });
});

// PUT /api/quizzes/:id
exports.updateQuiz = asyncHandler(async (req, res) => {
  const quiz = await loadQuiz(req.params.id);
  await ownCourse(quiz.course, req.user);
  if (req.body.questions) validateQuestions(req.body.questions);
  ['title', 'passPercentage', 'questions'].forEach((k) => { if (req.body[k] !== undefined) quiz[k] = req.body[k]; });
  await quiz.save();
  res.json({ quiz });
});

// DELETE /api/quizzes/:id
exports.deleteQuiz = asyncHandler(async (req, res) => {
  const quiz = await loadQuiz(req.params.id);
  await ownCourse(quiz.course, req.user);
  await Submission.deleteMany({ quiz: quiz._id });
  await quiz.deleteOne();
  res.json({ message: 'Quiz deleted' });
});

// GET /api/quizzes/:id — student view (no correct answers)
exports.getQuizForStudent = asyncHandler(async (req, res) => {
  const quiz = await loadQuiz(req.params.id);
  const enrolled = await Enrollment.exists({ student: req.user._id, course: quiz.course });
  if (!enrolled) throw httpError(403, 'Enroll in this course to take the quiz');
  res.json({
    quiz: {
      _id: quiz._id, title: quiz.title, passPercentage: quiz.passPercentage, course: quiz.course,
      questions: quiz.questions.map((q) => ({ _id: q._id, text: q.text, options: q.options })),
    },
  });
});

// POST /api/quizzes/:id/submit  { answers: [index | null, ...] } — auto graded
exports.submitQuiz = asyncHandler(async (req, res) => {
  const quiz = await loadQuiz(req.params.id);
  const enrolled = await Enrollment.exists({ student: req.user._id, course: quiz.course });
  if (!enrolled) throw httpError(403, 'Enroll in this course to take the quiz');

  const answers = Array.isArray(req.body.answers) ? req.body.answers : [];
  const review = quiz.questions.map((q, i) => ({
    questionId: q._id,
    yourIndex: Number.isInteger(answers[i]) ? answers[i] : null,
    correctIndex: q.correctIndex,
  }));
  const score = review.filter((r) => r.yourIndex === r.correctIndex).length;
  const total = quiz.questions.length;
  const percent = Math.round((score / total) * 100);
  const passed = percent >= quiz.passPercentage;

  await Submission.create({
    quiz: quiz._id, course: quiz.course, student: req.user._id,
    answers: review.map((r) => r.yourIndex), score, total, percent, passed,
  });
  res.json({ score, total, percent, passed, passPercentage: quiz.passPercentage, review });
});

// GET /api/quizzes/:id/submissions/me — quiz history
exports.mySubmissions = asyncHandler(async (req, res) => {
  const submissions = await Submission.find({ quiz: req.params.id, student: req.user._id }).sort('-createdAt');
  res.json({ submissions });
});

// GET /api/quizzes/:id/submissions — instructor: all results
exports.quizResults = asyncHandler(async (req, res) => {
  const quiz = await loadQuiz(req.params.id);
  await ownCourse(quiz.course, req.user);
  const submissions = await Submission.find({ quiz: quiz._id }).populate('student', 'name email').sort('-createdAt');
  res.json({ submissions });
});
