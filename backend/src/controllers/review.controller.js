const Review = require('../models/Review');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');

const recompute = async (courseId) => {
  const [agg] = await Review.aggregate([
    { $match: { course: courseId } },
    { $group: { _id: '$course', avg: { $avg: '$rating' }, n: { $sum: 1 } } },
  ]);
  await Course.findByIdAndUpdate(courseId, {
    ratingAvg: agg ? Number(agg.avg.toFixed(1)) : 0,
    ratingCount: agg ? agg.n : 0,
  });
};

// GET /api/courses/:courseId/reviews
exports.listReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ course: req.params.courseId }).populate('student', 'name profileImage').sort('-createdAt');
  res.json({ reviews });
});

// POST /api/courses/:courseId/reviews  { rating, comment } — one review per student, editable
exports.upsertReview = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.courseId);
  if (!course) throw httpError(404, 'Course not found');
  if (!(await Enrollment.exists({ student: req.user._id, course: course._id }))) {
    throw httpError(403, 'Only enrolled students can review a course');
  }
  const review = await Review.findOneAndUpdate(
    { course: course._id, student: req.user._id },
    { rating: req.body.rating, comment: req.body.comment || '' },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  await recompute(course._id);
  res.status(201).json({ review });
});

// DELETE /api/courses/:courseId/reviews/me
exports.deleteMyReview = asyncHandler(async (req, res) => {
  await Review.findOneAndDelete({ course: req.params.courseId, student: req.user._id });
  await recompute(new (require('mongoose').Types.ObjectId)(req.params.courseId));
  res.json({ message: 'Review removed' });
});
