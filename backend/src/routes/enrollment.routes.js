const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const c = require('../controllers/enrollment.controller');

router.post('/', protect, c.enroll);
router.get('/me', protect, c.myEnrollments);
router.get('/course/:courseId', protect, authorize('instructor', 'admin'), c.courseStudents);

module.exports = router;
