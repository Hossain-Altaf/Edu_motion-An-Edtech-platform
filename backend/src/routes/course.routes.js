const router = require('express').Router();
const { protect, optionalAuth, authorize } = require('../middleware/auth');
const c = require('../controllers/course.controller');

const instructor = [protect, authorize('instructor', 'admin')];

router.get('/', c.listCourses);
router.get('/categories', c.categories);
router.get('/instructor/mine', ...instructor, c.myCourses);
router.get('/instructor/stats', ...instructor, c.instructorStats);
router.post('/', ...instructor, c.createCourse);

router.get('/:id', optionalAuth, c.getCourse);
router.put('/:id', ...instructor, c.updateCourse);
router.put('/:id/submit', ...instructor, c.submitForReview);
router.delete('/:id', ...instructor, c.deleteCourse);

module.exports = router;
