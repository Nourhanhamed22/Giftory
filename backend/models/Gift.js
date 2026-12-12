const mongoose = require('mongoose');

const giftSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, required: true },
    featured: { type: Boolean, default: false },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    occasions: {
      type: [String],
      enum: ['birthday', 'anniversary', 'graduation', 'wedding', 'thank-you'],
      default: []
    },
    interests: { type: [String], default: [] },
    recipients: {
      type: [String],
      enum: ['her', 'him', 'mother', 'father', 'kids', 'friend'],
      default: []
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Gift', giftSchema);