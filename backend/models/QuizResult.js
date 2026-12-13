const mongoose = require('mongoose');

const quizResultSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recipient: { type: String, enum: ['her', 'him', 'mother', 'father', 'kids', 'friend'] },
    occasion: { type: String, enum: ['birthday', 'anniversary', 'graduation', 'wedding', 'thank-you'] },
    budget: { type: String, enum: ['0-500', '500-1000', '1000-2000', '2000-up'] },
    interest: { type: String, trim: true, maxlength: 30 }
  },
  { timestamps: true }
);

quizResultSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('QuizResult', quizResultSchema);