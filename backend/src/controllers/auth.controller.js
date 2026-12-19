const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const generateToken = require('../utils/generateToken');

const publicUser = (u) => ({
  _id: u._id, name: u.name, email: u.email, role: u.role, bio: u.bio, profileImage: u.profileImage,
});

// POST /api/auth/register  (students and instructors only; admins are seeded)
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  const safeRole = role === 'instructor' ? 'instructor' : 'student';
  const user = await User.create({ name, email, password, role: safeRole });
  res.status(201).json({ user: publicUser(user), token: generateToken(user._id) });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw httpError(400, 'Email and password are required');
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) throw httpError(401, 'Incorrect email or password');
  if (!user.isActive) throw httpError(403, 'This account has been deactivated');
  res.json({ user: publicUser(user), token: generateToken(user._id) });
});

// GET /api/auth/me
exports.me = asyncHandler(async (req, res) => res.json({ user: publicUser(req.user) }));

// PUT /api/auth/profile
exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, bio, profileImage } = req.body;
  if (name !== undefined) req.user.name = name;
  if (bio !== undefined) req.user.bio = bio;
  if (profileImage !== undefined) req.user.profileImage = profileImage;
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});

// PUT /api/auth/password
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword || ''))) throw httpError(400, 'Current password is incorrect');
  user.password = newPassword;
  await user.save();
  res.json({ message: 'Password updated' });
});
