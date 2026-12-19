const Section = require('../models/Section');
const Lesson = require('../models/Lesson');
const Progress = require('../models/Progress');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const ownCourse = require('../utils/ownership');

const LESSON_FIELDS = ['title', 'videoUrl', 'duration', 'resources', 'isPreview', 'order'];
const pickLesson = (body) => Object.fromEntries(LESSON_FIELDS.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));

const findSection = async (id) => {
  const section = await Section.findById(id);
  if (!section) throw httpError(404, 'Section not found');
  return section;
};

// POST /api/courses/:courseId/sections
exports.addSection = asyncHandler(async (req, res) => {
  await ownCourse(req.params.courseId, req.user);
  const order = await Section.countDocuments({ course: req.params.courseId });
  const section = await Section.create({ course: req.params.courseId, title: req.body.title, order });
  res.status(201).json({ section });
});

// PUT /api/sections/:id
exports.updateSection = asyncHandler(async (req, res) => {
  const section = await findSection(req.params.id);
  await ownCourse(section.course, req.user);
  if (req.body.title !== undefined) section.title = req.body.title;
  if (req.body.order !== undefined) section.order = req.body.order;
  await section.save();
  res.json({ section });
});

// DELETE /api/sections/:id
exports.deleteSection = asyncHandler(async (req, res) => {
  const section = await findSection(req.params.id);
  await ownCourse(section.course, req.user);
  const lessons = await Lesson.find({ section: section._id }).select('_id');
  const ids = lessons.map((l) => l._id);
  await Progress.updateMany({ course: section.course }, { $pull: { completedLessons: { $in: ids } } });
  await Lesson.deleteMany({ section: section._id });
  await section.deleteOne();
  res.json({ message: 'Section deleted' });
});

// POST /api/sections/:sectionId/lessons
exports.addLesson = asyncHandler(async (req, res) => {
  const section = await findSection(req.params.sectionId);
  await ownCourse(section.course, req.user);
  const order = await Lesson.countDocuments({ section: section._id });
  const lesson = await Lesson.create({ ...pickLesson(req.body), section: section._id, course: section.course, order });
  res.status(201).json({ lesson });
});

// PUT /api/lessons/:id
exports.updateLesson = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findById(req.params.id);
  if (!lesson) throw httpError(404, 'Lesson not found');
  await ownCourse(lesson.course, req.user);
  Object.assign(lesson, pickLesson(req.body));
  await lesson.save();
  res.json({ lesson });
});

// DELETE /api/lessons/:id
exports.deleteLesson = asyncHandler(async (req, res) => {
  const lesson = await Lesson.findById(req.params.id);
  if (!lesson) throw httpError(404, 'Lesson not found');
  await ownCourse(lesson.course, req.user);
  await Progress.updateMany({ course: lesson.course }, { $pull: { completedLessons: lesson._id } });
  await lesson.deleteOne();
  res.json({ message: 'Lesson deleted' });
});
