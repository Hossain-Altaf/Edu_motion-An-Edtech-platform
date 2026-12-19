const Course = require('../models/Course');
const Section = require('../models/Section');
const Lesson = require('../models/Lesson');
const Enrollment = require('../models/Enrollment');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const ownCourse = require('../utils/ownership');
const { deleteCourseCascade } = require('../utils/cascade');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const SORTS = {
  newest: { createdAt: -1 },
  popular: { enrollmentCount: -1 },
  rating: { ratingAvg: -1 },
  priceLow: { price: 1 },
  priceHigh: { price: -1 },
};
const EDITABLE = ['title', 'description', 'category', 'difficulty', 'price', 'thumbnail', 'prerequisites'];
const pick = (body) => Object.fromEntries(EDITABLE.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));

// GET /api/courses  — public browse, search, filter
exports.listCourses = asyncHandler(async (req, res) => {
  const { q, category, difficulty, price, sort = 'newest', page = 1, limit = 12 } = req.query;
  const filter = { status: 'published' };
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ title: rx }, { description: rx }, { category: rx }];
  }
  if (category) filter.category = category;
  if (difficulty) filter.difficulty = difficulty;
  if (price === 'free') filter.price = 0;
  if (price === 'paid') filter.price = { $gt: 0 };

  const p = Math.max(Number(page) || 1, 1);
  const l = Math.min(Number(limit) || 12, 48);
  const [courses, total] = await Promise.all([
    Course.find(filter).populate('instructor', 'name').sort(SORTS[sort] || SORTS.newest).skip((p - 1) * l).limit(l),
    Course.countDocuments(filter),
  ]);
  res.json({ courses, total, page: p, pages: Math.ceil(total / l) });
});

// GET /api/courses/categories
exports.categories = asyncHandler(async (req, res) => {
  res.json({ categories: (await Course.distinct('category', { status: 'published' })).sort() });
});

// GET /api/courses/:id — details + curriculum (video URLs hidden unless enrolled / preview / owner)
exports.getCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id).populate('instructor', 'name bio profileImage');
  if (!course) throw httpError(404, 'Course not found');

  const user = req.user;
  const isOwner = !!user && (user.role === 'admin' || course.instructor._id.equals(user._id));
  if (course.status !== 'published' && !isOwner) throw httpError(404, 'Course not found');

  const [sections, lessons] = await Promise.all([
    Section.find({ course: course._id }).sort('order').lean(),
    Lesson.find({ course: course._id }).sort('order').lean(),
  ]);
  const enrolled = user ? !!(await Enrollment.exists({ student: user._id, course: course._id })) : false;
  const canWatch = enrolled || isOwner;

  const curriculum = sections.map((s) => ({
    ...s,
    lessons: lessons
      .filter((l) => String(l.section) === String(s._id))
      .map((l) => (canWatch || l.isPreview ? l : { ...l, videoUrl: undefined, resources: undefined })),
  }));
  res.json({ course, curriculum, enrolled, isOwner });
});

// POST /api/courses  (instructor)
exports.createCourse = asyncHandler(async (req, res) => {
  const course = await Course.create({ ...pick(req.body), instructor: req.user._id });
  res.status(201).json({ course });
});

// PUT /api/courses/:id
exports.updateCourse = asyncHandler(async (req, res) => {
  const course = await ownCourse(req.params.id, req.user);
  Object.assign(course, pick(req.body));
  // Editing a published/rejected course sends it back for review only if the instructor changed it
  await course.save();
  res.json({ course });
});

// PUT /api/courses/:id/submit  — instructor asks admin to review the course
exports.submitForReview = asyncHandler(async (req, res) => {
  const course = await ownCourse(req.params.id, req.user);
  if (course.status === 'published') throw httpError(400, 'Course is already published');
  const lessonCount = await Lesson.countDocuments({ course: course._id });
  if (!lessonCount) throw httpError(400, 'Add at least one lesson before submitting');
  course.status = 'pending';
  await course.save();
  res.json({ course });
});

// DELETE /api/courses/:id
exports.deleteCourse = asyncHandler(async (req, res) => {
  const course = await ownCourse(req.params.id, req.user);
  await deleteCourseCascade(course._id);
  res.json({ message: 'Course deleted' });
});

// GET /api/courses/instructor/mine
exports.myCourses = asyncHandler(async (req, res) => {
  const courses = await Course.find({ instructor: req.user._id }).sort('-createdAt');
  res.json({ courses });
});

// GET /api/courses/instructor/stats
exports.instructorStats = asyncHandler(async (req, res) => {
  const courses = await Course.find({ instructor: req.user._id }).select('title status enrollmentCount ratingAvg ratingCount price');
  const totalStudents = courses.reduce((n, c) => n + c.enrollmentCount, 0);
  const rated = courses.filter((c) => c.ratingCount > 0);
  const avgRating = rated.length ? rated.reduce((n, c) => n + c.ratingAvg, 0) / rated.length : 0;
  res.json({
    totalCourses: courses.length,
    published: courses.filter((c) => c.status === 'published').length,
    totalStudents,
    avgRating: Number(avgRating.toFixed(1)),
    perCourse: courses,
  });
});
