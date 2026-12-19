const Course = require('../models/Course');
const Section = require('../models/Section');
const Lesson = require('../models/Lesson');
const Enrollment = require('../models/Enrollment');
const Progress = require('../models/Progress');
const Quiz = require('../models/Quiz');
const Submission = require('../models/Submission');
const Review = require('../models/Review');

// Deletes a course and everything that belongs to it.
exports.deleteCourseCascade = async (courseId) => {
  await Promise.all([
    Section.deleteMany({ course: courseId }),
    Lesson.deleteMany({ course: courseId }),
    Enrollment.deleteMany({ course: courseId }),
    Progress.deleteMany({ course: courseId }),
    Quiz.deleteMany({ course: courseId }),
    Submission.deleteMany({ course: courseId }),
    Review.deleteMany({ course: courseId }),
  ]);
  await Course.findByIdAndDelete(courseId);
};
