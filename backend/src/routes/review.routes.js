const router = require('express').Router();
const { protect } = require('../middleware/auth');
const c = require('../controllers/review.controller');

router.get('/courses/:courseId/reviews', c.listReviews);
router.post('/courses/:courseId/reviews', protect, c.upsertReview);
router.delete('/courses/:courseId/reviews/me', protect, c.deleteMyReview);

module.exports = router;
