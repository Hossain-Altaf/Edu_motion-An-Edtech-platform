const router = require('express').Router();
const { protect } = require('../middleware/auth');
const c = require('../controllers/learn.controller');

router.use(protect);
router.get('/:courseId', c.getLearningData);
router.put('/:courseId/lessons/:lessonId/complete', c.setLessonCompleted);
router.put('/:courseId/last-watched', c.setLastWatched);

module.exports = router;
