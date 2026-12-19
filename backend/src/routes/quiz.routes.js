const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const c = require('../controllers/quiz.controller');

const instructor = [protect, authorize('instructor', 'admin')];

router.route('/courses/:courseId/quizzes').get(...instructor, c.listCourseQuizzes).post(...instructor, c.createQuiz);
router.route('/quizzes/:id').get(protect, c.getQuizForStudent).put(...instructor, c.updateQuiz).delete(...instructor, c.deleteQuiz);
router.post('/quizzes/:id/submit', protect, c.submitQuiz);
router.get('/quizzes/:id/submissions/me', protect, c.mySubmissions);
router.get('/quizzes/:id/submissions', ...instructor, c.quizResults);

module.exports = router;
