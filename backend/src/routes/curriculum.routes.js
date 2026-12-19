const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const c = require('../controllers/curriculum.controller');

const instructor = [protect, authorize('instructor', 'admin')];

router.post('/courses/:courseId/sections', ...instructor, c.addSection);
router.route('/sections/:id').put(...instructor, c.updateSection).delete(...instructor, c.deleteSection);
router.post('/sections/:sectionId/lessons', ...instructor, c.addLesson);
router.route('/lessons/:id').put(...instructor, c.updateLesson).delete(...instructor, c.deleteLesson);

module.exports = router;
