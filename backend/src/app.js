const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/courses', require('./routes/course.routes'));
app.use('/api/enrollments', require('./routes/enrollment.routes'));
app.use('/api/learn', require('./routes/learn.routes'));
app.use('/api/admin', require('./routes/admin.routes'));
app.use('/api', require('./routes/curriculum.routes'));
app.use('/api', require('./routes/quiz.routes'));
app.use('/api', require('./routes/review.routes'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
