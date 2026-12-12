const Review = require('../models/Review');
const Gift = require('../models/Gift');

const findGift = async (rawId) => {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) return null;
  return Gift.findOne({ id });
};

const getReviews = async (req, res) => {
  try {
    const gift = await findGift(req.params.id);
    if (!gift) return res.status(404).json({ message: 'Gift not found' });

    const reviews = await Review.find({ gift: gift._id })
      .populate('user', 'fullName')
      .sort({ createdAt: -1 });

    const total = reviews.reduce((sum, review) => sum + review.rating, 0);
    const average = reviews.length ? Math.round((total / reviews.length) * 10) / 10 : 0;

    res.status(200).json({ count: reviews.length, average, data: reviews });
  } catch (error) {
    res.status(500).json({ message: 'Server error while loading reviews' });
  }
};

const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const value = Number(rating);

    if (!Number.isInteger(value) || value < 1 || value > 5) {
      return res.status(400).json({ message: 'Rating must be a whole number from 1 to 5' });
    }
    if (comment !== undefined && typeof comment !== 'string') {
      return res.status(400).json({ message: 'Invalid comment' });
    }

    const gift = await findGift(req.params.id);
    if (!gift) return res.status(404).json({ message: 'Gift not found' });

    const review = await Review.create({
      user: req.user.id,
      gift: gift._id,
      rating: value,
      comment
    });

    res.status(201).json({ data: review });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'You already reviewed this gift' });
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Server error while saving the review' });
  }
};

module.exports = { getReviews, addReview };