const Wishlist = require('../models/Wishlist');
const Gift = require('../models/Gift');

// Same rule as the gifts API: a gift id is a whole number greater than zero.
const isValidId = (value) => Number.isInteger(value) && value > 0;

// GET /api/v1/wishlist
// Returns the full gift objects the user saved, in the order they were added.
const getWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ userId: req.user.id });
    const ids = wishlist ? wishlist.giftIds : [];

    const gifts = await Gift.find({ id: { $in: ids } });
    const giftsById = new Map(gifts.map((gift) => [gift.id, gift]));
    const ordered = ids.filter((id) => giftsById.has(id)).map((id) => giftsById.get(id));

    res.status(200).json({ count: ordered.length, data: ordered });
  } catch (error) {
    console.error('Get wishlist error:', error.message);
    res.status(500).json({ error: 'Server error while loading the wishlist' });
  }
};

// POST /api/v1/wishlist   body: { "giftId": 3 }
// 201 when the gift is added, 200 when it was already saved.
const addToWishlist = async (req, res) => {
  try {
    const giftId = req.body && req.body.giftId;
    if (!isValidId(giftId)) {
      return res.status(400).json({ error: 'giftId must be a whole number greater than zero' });
    }

    const gift = await Gift.findOne({ id: giftId });
    if (!gift) {
      return res.status(404).json({ error: 'Gift not found' });
    }

    const existing = await Wishlist.findOne({ userId: req.user.id });
    if (existing && existing.giftIds.includes(giftId)) {
      return res.status(200).json({ message: 'Gift is already in your wishlist', giftIds: existing.giftIds });
    }

    // $addToSet never creates duplicates, upsert creates the wishlist on first use.
    const updated = await Wishlist.findOneAndUpdate(
      { userId: req.user.id },
      { $addToSet: { giftIds: giftId } },
      { returnDocument: 'after', upsert: true }
    );

    res.status(201).json({ message: 'Gift added to your wishlist', giftIds: updated.giftIds });
  } catch (error) {
    console.error('Add to wishlist error:', error.message);
    res.status(500).json({ error: 'Server error while updating the wishlist' });
  }
};

// DELETE /api/v1/wishlist/:id
const removeFromWishlist = async (req, res) => {
  try {
    const giftId = Number(req.params.id);
    if (!isValidId(giftId)) {
      return res.status(400).json({ error: 'Invalid gift id' });
    }

    const existing = await Wishlist.findOne({ userId: req.user.id });
    if (!existing || !existing.giftIds.includes(giftId)) {
      return res.status(404).json({ error: 'Gift is not in your wishlist' });
    }

    const updated = await Wishlist.findOneAndUpdate(
      { userId: req.user.id },
      { $pull: { giftIds: giftId } },
      { returnDocument: 'after' }
    );

    res.status(200).json({ message: 'Gift removed from your wishlist', giftIds: updated.giftIds });
  } catch (error) {
    console.error('Remove from wishlist error:', error.message);
    res.status(500).json({ error: 'Server error while updating the wishlist' });
  }
};

// DELETE /api/v1/wishlist
// Removes every gift (the "Clear all" button).
const clearWishlist = async (req, res) => {
  try {
    await Wishlist.findOneAndUpdate({ userId: req.user.id }, { $set: { giftIds: [] } });
    res.status(200).json({ message: 'Wishlist cleared', giftIds: [] });
  } catch (error) {
    console.error('Clear wishlist error:', error.message);
    res.status(500).json({ error: 'Server error while clearing the wishlist' });
  }
};

module.exports = { getWishlist, addToWishlist, removeFromWishlist, clearWishlist };
