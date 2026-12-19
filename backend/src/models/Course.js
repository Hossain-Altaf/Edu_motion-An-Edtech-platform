const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    instructor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 120 },
    description: { type: String, required: [true, 'Description is required'] },
    category: { type: String, required: [true, 'Category is required'], trim: true },
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    price: { type: Number, default: 0, min: 0 }, // 0 = free
    thumbnail: { type: String, default: '' },
    prerequisites: [{ type: String, trim: true }],
    // draft -> pending (submitted) -> published | rejected
    status: { type: String, enum: ['draft', 'pending', 'published', 'rejected'], default: 'draft' },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    enrollmentCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

courseSchema.index({ status: 1, category: 1 });

module.exports = mongoose.model('Course', courseSchema);
