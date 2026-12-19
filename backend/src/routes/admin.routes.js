const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const c = require('../controllers/admin.controller');

router.use(protect, authorize('admin'));
router.get('/stats', c.stats);
router.get('/users', c.listUsers);
router.route('/users/:id').put(c.updateUser).delete(c.deleteUser);
router.get('/courses', c.listCourses);
router.put('/courses/:id/status', c.setCourseStatus);
router.delete('/courses/:id', c.deleteCourse);

module.exports = router;
