const QuizResult = require('../models/QuizResult');

const FIELDS = ['recipient', 'occasion', 'budget', 'interest'];

const saveQuizResult = async (req, res) => {
  try {
    const body = req.body || {};
    const answers = {};
    for (const field of FIELDS) {
      const value = body[field];
      if (value === undefined || value === '') continue;
      if (typeof value !== 'string') {
        return res.status(400).json({ message: 'Invalid answers' });
      }
      answers[field] = value;
    }
    if (Object.keys(answers).length === 0) {
      return res.status(400).json({ message: 'Provide at least one answer' });
    }

    const result = await QuizResult.create({ user: req.user.id, ...answers });
    res.status(201).json({ data: result });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Server error while saving the quiz result' });
  }
};

const getMyQuizResults = async (req, res) => {
  try {
    const results = await QuizResult.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(20);
    res.status(200).json({ count: results.length, data: results });
  } catch (error) {
    res.status(500).json({ message: 'Server error while loading quiz results' });
  }
};

module.exports = { saveQuizResult, getMyQuizResults };
