// Usage: throw httpError(404, 'Course not found')
module.exports = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};
