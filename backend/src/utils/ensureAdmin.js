const User = require('../models/User');

// Makes sure an admin account exists. Credentials come from .env (ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD).
// Admins cannot self-register, so this is how the first admin is created.
module.exports = async function ensureAdmin() {
  const email = (process.env.ADMIN_EMAIL || 'admin@edtech.test').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'admin123';
  const name = process.env.ADMIN_NAME || 'Admin';

  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      await existing.save();
      console.log(`Promoted ${email} to admin`);
    }
    return;
  }
  await User.create({ name, email, password, role: 'admin' });
  console.log(`Admin account created: ${email}`);
  if (!process.env.ADMIN_PASSWORD) console.warn('Using the default admin password. Set ADMIN_PASSWORD in .env.');
};
