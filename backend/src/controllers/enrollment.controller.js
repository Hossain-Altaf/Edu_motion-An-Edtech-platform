const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const Enrollment = require('../models/Enrollment');
const Progress = require('../models/Progress');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const ownCourse = require('../utils/ownership');

const percentOf = (done, total) => (total ? Math.round((done / total) * 100) : 0);

// POST /api/enrollments  { courseId }
// NOTE: paid courses enroll without payment for now. Payment gateway comes in Phase 2.
exports.enroll = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.body.courseId);
  if (!course || course.status !== 'published') throw httpError(404, 'Course not found');
  if (course.instructor.equals(req.user._id)) throw httpError(400, 'You cannot enroll in your own course');
  if (await Enrollment.exists({ student: req.user._id, course: course._id })) {
    throw httpError(400, 'You are already enrolled in this course');
  }
  const enrollment = await Enrollment.create({ student: req.user._id, course: course._id });
  await Progress.create({ student: req.user._id, course: course._id });
  await Course.findByIdAndUpdate(course._id, { $inc: { enrollmentCount: 1 } });
  res.status(201).json({ enrollment });
});

// GET /api/enrollments/me — powers "My Learning" and the student dashboard
exports.myEnrollments = asyncHandler(async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user._id })
    .populate({ path: 'course', populate: { path: 'instructor', select: 'name' } })
    .sort('-enrolledAt');
  const valid = enrollments.filter((e) => e.course);
  const courseIds = valid.map((e) => e.course._id);

  const [lessonCounts, progresses] = await Promise.all([
    Lesson.aggregate([{ $match: { course: { $in: courseIds } } }, { $group: { _id: '$course', n: { $sum: 1 } } }]),
    Progress.find({ student: req.user._id, course: { $in: courseIds } }),
  ]);
  const totals = Object.fromEntries(lessonCounts.map((x) => [String(x._id), x.n]));
  const progMap = Object.fromEntries(progresses.map((p) => [String(p.course), p]));

  const items = valid.map((e) => {
    const prog = progMap[String(e.course._id)];
    const total = totals[String(e.course._id)] || 0;
    const done = prog ? prog.completedLessons.length : 0;
    return {
      course: e.course,
      enrolledAt: e.enrolledAt,
      totalLessons: total,
      completedLessons: done,
      percent: percentOf(done, total),
      lastWatchedLesson: prog ? prog.lastWatchedLesson : null,
      lastAccessed: prog ? prog.updatedAt : e.enrolledAt,
    };
  });
  res.json({ enrollments: items });
});

// GET /api/enrollments/course/:courseId — instructor: students of a course
exports.courseStudents = asyncHandler(async (req, res) => {
  const course = await ownCourse(req.params.courseId, req.user);
  const [enrollments, total, progresses] = await Promise.all([
    Enrollment.find({ course: course._id }).populate('student', 'name email').sort('-enrolledAt'),
    Lesson.countDocuments({ course: course._id }),
    Progress.find({ course: course._id }),
  ]);
  const progMap = Object.fromEntries(progresses.map((p) => [String(p.student), p]));
  const students = enrollments
    .filter((e) => e.student)
    .map((e) => {
      const done = progMap[String(e.student._id)]?.completedLessons.length || 0;
      return { student: e.student, enrolledAt: e.enrolledAt, percent: percentOf(done, total) };
    });
  res.json({ students });
});
