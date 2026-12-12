const Gift = require('../models/Gift');
require('../models/Category');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isText = (value) => value === undefined || typeof value === 'string';

const parseBudget = (value) => {
  const parts = value.split('-');

  if (parts.length !== 2 || parts.some((part) => part.trim() === '')) {
    return { min: NaN, max: NaN };
  }

  const [min, max] = parts;
  return { min: Number(min), max: max === 'up' ? null : Number(max) };
};

const getGifts = async (req, res) => {
  try {
    const { recipient, occasion, budget, search, featured } = req.query;
    if (![recipient, occasion, budget, search, featured].every(isText)) {
      return res.status(400).json({ message: 'Invalid query' });
    }
    const filter = {};
    if (featured === 'true') filter.featured = true;

    if (recipient) filter.recipients = recipient;
    if (occasion) filter.occasions = occasion;

    if (budget) {
      const { min, max } = parseBudget(budget);

      if (
        !Number.isFinite(min) ||
        min < 0 ||
        (max !== null && (!Number.isFinite(max) || max < 0 || min > max))
      ) {
        return res.status(400).json({ message: 'Invalid budget value' });
      }

      filter.price = max === null
        ? { $gte: min }
        : { $gte: min, $lte: max };
    }

    if (search) {
      const pattern = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ name: pattern }, { description: pattern }];
    }

    const gifts = await Gift.find(filter).populate('category', 'name').sort({ id: 1 });
    res.status(200).json({ count: gifts.length, data: gifts });
  } catch (error) {
    res.status(500).json({ message: 'Server error while loading gifts' });
  }
};

const getGiftById = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'Invalid gift id' });
    }
    const gift = await Gift.findOne({ id }).populate('category', 'name');
    if (!gift) {
      return res.status(404).json({ message: 'Gift not found' });
    }

    res.status(200).json({ data: gift });
  } catch (error) {
    res.status(500).json({ message: 'Server error while loading the gift' });
  }
};

module.exports = { getGifts, getGiftById };