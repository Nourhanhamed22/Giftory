const mongoose = require('mongoose');

// One wishlist per user.
// userId  -> the owner (User collection)
// giftIds -> the saved gifts, stored as the numeric Gift.id (the same id the frontend uses)
const wishlistSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    giftIds: {
      type: [Number],
      default: []
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Wishlist', wishlistSchema);
