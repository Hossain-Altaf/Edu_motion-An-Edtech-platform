const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');

const readUser = async (req) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  try {
    const decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    return user && user.isActive ? user : null;
  } catch {
    return null;
  }
};

// Requires a valid token.
exports.protect = asyncHandler(async (req, res, next) => {
  const user = await readUser(req);
  if (!user) throw httpError(401, 'Please log in to continue');
  req.user = user;
  next();
});

// Attaches req.user if a valid token is present, but never blocks.
exports.optionalAuth = asyncHandler(async (req, res, next) => {
  req.user = await readUser(req);
  next();
});

// Role-based authorization: authorize('admin', 'instructor')
exports.authorize =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(httpError(403, 'You do not have permission to do this'));
    }
    next();
  };
