const Course = require('../models/Course');
const Section = require('../models/Section');
const Lesson = require('../models/Lesson');
const Enrollment = require('../models/Enrollment');
const Progress = require('../models/Progress');
const Quiz = require('../models/Quiz');
const Submission = require('../models/Submission');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');

const assertAccess = async (courseId, user) => {
  const course = await Course.findById(courseId).populate('instructor', 'name');
  if (!course) throw httpError(404, 'Course not found');
  const isOwner = user.role === 'admin' || course.instructor._id.equals(user._id);
  const enrolled = await Enrollment.exists({ student: user._id, course: course._id });
  if (!enrolled && !isOwner) throw httpError(403, 'Enroll in this course to start learning');
  return { course, isOwner };
};

const percent = async (courseId, completed) => {
  const total = await Lesson.countDocuments({ course: courseId });
  return total ? Math.round((completed / total) * 100) : 0;
};

// GET /api/learn/:courseId — everything the course player needs
exports.getLearningData = asyncHandler(async (req, res) => {
  const { course } = await assertAccess(req.params.courseId, req.user);
  const [sections, lessons, quizzes, submissions] = await Promise.all([
    Section.find({ course: course._id }).sort('order').lean(),
    Lesson.find({ course: course._id }).sort('order').lean(),
    Quiz.find({ course: course._id }).select('title passPercentage questions').lean(),
    Submission.find({ course: course._id, student: req.user._id }).select('quiz percent passed').lean(),
  ]);
  let progress = await Progress.findOne({ student: req.user._id, course: course._id });
  if (!progress) progress = { completedLessons: [], lastWatchedLesson: null, lastPosition: 0 };

  const curriculum = sections.map((s) => ({
    ...s,
    lessons: lessons.filter((l) => String(l.section) === String(s._id)),
  }));
  const best = {};
  submissions.forEach((s) => {
    const k = String(s.quiz);
    if (!best[k] || s.percent > best[k].percent) best[k] = { percent: s.percent, passed: s.passed };
  });
  res.json({
    course,
    curriculum,
    progress: {
      completedLessons: progress.completedLessons,
      lastWatchedLesson: progress.lastWatchedLesson,
      lastPosition: progress.lastPosition,
      percent: await percent(course._id, progress.completedLessons.length),
    },
    quizzes: quizzes.map((q) => ({
      _id: q._id, title: q.title, passPercentage: q.passPercentage,
      questionCount: q.questions.length, best: best[String(q._id)] || null,
    })),
  });
});

// PUT /api/learn/:courseId/lessons/:lessonId/complete  { completed: true|false }
exports.setLessonCompleted = asyncHandler(async (req, res) => {
  const { courseId, lessonId } = req.params;
  await assertAccess(courseId, req.user);
  const lesson = await Lesson.findOne({ _id: lessonId, course: courseId });
  if (!lesson) throw httpError(404, 'Lesson not found');

  const update = req.body.completed === false
    ? { $pull: { completedLessons: lesson._id } }
    : { $addToSet: { completedLessons: lesson._id }, $set: { lastWatchedLesson: lesson._id } };
  const progress = await Progress.findOneAndUpdate(
    { student: req.user._id, course: courseId }, update, { new: true, upsert: true }
  );
  res.json({
    completedLessons: progress.completedLessons,
    percent: await percent(courseId, progress.completedLessons.length),
  });
});

// PUT /api/learn/:courseId/last-watched  { lessonId, position }
exports.setLastWatched = asyncHandler(async (req, res) => {
  await assertAccess(req.params.courseId, req.user);
  const { lessonId, position = 0 } = req.body;
  await Progress.findOneAndUpdate(
    { student: req.user._id, course: req.params.courseId },
    { $set: { lastWatchedLesson: lessonId, lastPosition: Math.max(0, Number(position) || 0) } },
    { upsert: true }
  );
  res.json({ ok: true });
});
