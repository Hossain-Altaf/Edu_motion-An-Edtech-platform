const Course = require('../models/Course');
const httpError = require('./httpError');

// Returns the course if the user owns it (or is an admin); otherwise throws.
module.exports = async function ownCourse(courseId, user) {
  const course = await Course.findById(courseId);
  if (!course) throw httpError(404, 'Course not found');
  if (user.role !== 'admin' && !course.instructor.equals(user._id)) {
    throw httpError(403, 'You do not own this course');
  }
  return course;
};
