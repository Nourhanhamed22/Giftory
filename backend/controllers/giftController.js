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
const WEIGHTS = { recipient: 3, occasion: 3, interest: 2, budget: 2 };

const scoreGift = (gift, { recipient, occasion, interest, min, max }) => {
  let score = 0;
  if (recipient && gift.recipients.includes(recipient)) score += WEIGHTS.recipient;
  if (occasion && gift.occasions.includes(occasion)) score += WEIGHTS.occasion;
  if (interest && gift.interests.includes(interest)) score += WEIGHTS.interest;
  if (min !== null && gift.price >= min && (max === null || gift.price <= max)) {
    score += WEIGHTS.budget;
  }
  return score;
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
const recommendGifts = async (req, res) => {
  try {
    const { recipient, occasion, budget, interest } = req.query;
    if (![recipient, occasion, budget, interest].every(isText)) {
      return res.status(400).json({ message: 'Invalid query' });
    }

    let min = null;
    let max = null;
    if (budget) {
      const parsed = parseBudget(budget);
      if (
        !Number.isFinite(parsed.min) ||
        parsed.min < 0 ||
        (parsed.max !== null && (!Number.isFinite(parsed.max) || parsed.max < 0 || parsed.min > parsed.max))
      ) {
        return res.status(400).json({ message: 'Invalid budget value' });
      }
      min = parsed.min;
      max = parsed.max;
    }

    if (!recipient && !occasion && !interest && !budget) {
      return res.status(400).json({ message: 'Provide at least one of: recipient, occasion, budget, interest' });
    }

    const gifts = await Gift.find().populate('category', 'name');
    const criteria = { recipient, occasion, interest, min, max };

    const data = gifts
      .map((gift) => ({ gift, score: scoreGift(gift, criteria) }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score || a.gift.id - b.gift.id)
      .map(({ gift, score }) => ({ ...gift.toObject(), score }));

    res.status(200).json({ count: data.length, data });
  } catch (error) {
    res.status(500).json({ message: 'Server error while loading recommendations' });
  }
};
module.exports = { getGifts, getGiftById, recommendGifts };