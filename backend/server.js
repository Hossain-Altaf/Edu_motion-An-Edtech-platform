require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');
const ensureAdmin = require('./src/utils/ensureAdmin');

const PORT = process.env.PORT || 5000;

connectDB()
  .then(ensureAdmin)
  .then(() => app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`)));
