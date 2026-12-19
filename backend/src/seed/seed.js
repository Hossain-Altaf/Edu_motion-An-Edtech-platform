require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Course = require('../models/Course');
const Section = require('../models/Section');
const Lesson = require('../models/Lesson');
const Quiz = require('../models/Quiz');

const VIDEO = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
const VIDEO2 = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4';

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User, Course, Section, Lesson, Quiz].map((m) => m.deleteMany({})));

  await User.create({ name: 'Admin', email: 'admin@edtech.test', password: 'admin123', role: 'admin' });
  const teacher = await User.create({
    name: 'Nusrat Jahan', email: 'instructor@edtech.test', password: 'teacher123', role: 'instructor',
    bio: 'Full-stack developer and teacher with 8 years of experience.',
  });
  await User.create({ name: 'Rafiq Ahmed', email: 'student@edtech.test', password: 'student123', role: 'student' });

  const web = await Course.create({
    instructor: teacher._id, title: 'Complete Web Development', category: 'Web Development', difficulty: 'beginner',
    price: 0, status: 'published', prerequisites: ['A computer and curiosity'],
    description: 'Go from zero to building real websites. You will learn HTML, CSS and JavaScript step by step with hands-on lessons.',
  });
  const s1 = await Section.create({ course: web._id, title: 'Module 1: HTML & CSS', order: 0 });
  const s2 = await Section.create({ course: web._id, title: 'Module 2: JavaScript', order: 1 });
  const mk = (section, order, title, videoUrl, duration, isPreview = false) =>
    Lesson.create({ section: section._id, course: web._id, title, videoUrl, duration, order, isPreview,
      resources: [{ title: 'Lesson notes (PDF)', url: 'https://example.com/notes.pdf' }] });
  await mk(s1, 0, 'Introduction to HTML', VIDEO, 10, true);
  await mk(s1, 1, 'HTML Forms', VIDEO2, 14);
  await mk(s2, 0, 'JavaScript Basics', VIDEO, 18);
  await mk(s2, 1, 'DOM Manipulation', VIDEO2, 22);

  await Quiz.create({
    course: web._id, title: 'JavaScript Quiz', passPercentage: 60,
    questions: [
      { text: 'Which keyword declares a block-scoped variable?', options: ['var', 'let', 'define', 'int'], correctIndex: 1 },
      { text: 'What does DOM stand for?', options: ['Data Object Model', 'Document Object Model', 'Display Order Mode', 'Digital Output Method'], correctIndex: 1 },
      { text: 'Which method selects an element by its id?', options: ['getElementById', 'queryAll', 'selectId', 'findElement'], correctIndex: 0 },
    ],
  });

  const py = await Course.create({
    instructor: teacher._id, title: 'Python for Data Science', category: 'Data Science', difficulty: 'intermediate',
    price: 1500, status: 'published',
    description: 'Learn Python, NumPy and Pandas to analyse real datasets and build your first models.',
  });
  const ps = await Section.create({ course: py._id, title: 'Getting started', order: 0 });
  await Lesson.create({ section: ps._id, course: py._id, title: 'Setting up your environment', videoUrl: VIDEO, duration: 12, order: 0, isPreview: true });

  console.log('Seeded. Logins: admin@edtech.test / admin123, instructor@edtech.test / teacher123, student@edtech.test / student123');
  await mongoose.disconnect();
})();
