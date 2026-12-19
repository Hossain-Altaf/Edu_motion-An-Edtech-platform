const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const { deleteCourseCascade } = require('../utils/cascade');

// GET /api/admin/stats
exports.stats = asyncHandler(async (req, res) => {
  const [students, instructors, courses, pending, enrollments, recentCourses] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'instructor' }),
    Course.countDocuments({ status: 'published' }),
    Course.countDocuments({ status: 'pending' }),
    Enrollment.countDocuments(),
    Course.find().sort('-createdAt').limit(5).populate('instructor', 'name'),
  ]);
  res.json({ students, instructors, publishedCourses: courses, pendingCourses: pending, enrollments, recentCourses });
});

// GET /api/admin/users?role=&q=
exports.listUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.q) {
    const rx = new RegExp(req.query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: rx }, { email: rx }];
  }
  res.json({ users: await User.find(filter).sort('-createdAt') });
});

// PUT /api/admin/users/:id  { isActive?, role? }
exports.updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw httpError(404, 'User not found');
  if (user._id.equals(req.user._id)) throw httpError(400, 'You cannot change your own account here');
  if (req.body.isActive !== undefined) user.isActive = !!req.body.isActive;
  if (['student', 'instructor', 'admin'].includes(req.body.role)) user.role = req.body.role;
  await user.save();
  res.json({ user });
});

// DELETE /api/admin/users/:id
exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw httpError(404, 'User not found');
  if (user._id.equals(req.user._id)) throw httpError(400, 'You cannot delete yourself');
  const owned = await Course.find({ instructor: user._id }).select('_id');
  for (const c of owned) await deleteCourseCascade(c._id);
  await Enrollment.deleteMany({ student: user._id });
  await user.deleteOne();
  res.json({ message: 'User deleted' });
});

// GET /api/admin/courses?status=
exports.listCourses = asyncHandler(async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  res.json({ courses: await Course.find(filter).populate('instructor', 'name email').sort('-createdAt') });
});

// PUT /api/admin/courses/:id/status  { status: 'published' | 'rejected' | 'pending' }
exports.setCourseStatus = asyncHandler(async (req, res) => {
  if (!['published', 'rejected', 'pending'].includes(req.body.status)) throw httpError(400, 'Invalid status');
  const course = await Course.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!course) throw httpError(404, 'Course not found');
  res.json({ course });
});

// DELETE /api/admin/courses/:id
exports.deleteCourse = asyncHandler(async (req, res) => {
  await deleteCourseCascade(req.params.id);
  res.json({ message: 'Course deleted' });
});
