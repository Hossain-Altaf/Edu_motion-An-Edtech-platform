const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema(
  {
    section: { type: mongoose.Schema.Types.ObjectId, ref: 'Section', required: true, index: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    title: { type: String, required: [true, 'Lesson title is required'], trim: true },
    // Videos are NOT stored in MongoDB: only the URL (Cloudinary, Mux, S3, YouTube...).
    videoUrl: { type: String, default: '' },
    duration: { type: Number, default: 0 }, // minutes
    resources: [{ title: { type: String, trim: true }, url: { type: String, trim: true } }],
    order: { type: Number, default: 0 },
    isPreview: { type: Boolean, default: false }, // free preview for non-enrolled visitors
  },
  { timestamps: true }
);

module.exports = mongoose.model('Lesson', lessonSchema);
