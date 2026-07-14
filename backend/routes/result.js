const express = require('express');
const { chatCompletion } = require('../services/ai');
const Result = require('../models/Result');
const router = express.Router();

// Generate a unique card ID
function generateCardId(name, skill) {
  const slug = name.toLowerCase().replace(/\s+/g, '-');
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${slug}-${skill.toLowerCase()}-${rand}`;
}

// POST /api/result/evaluate
// Body: { studentName, skill, task, answer }
router.post('/evaluate', async (req, res) => {
  const { studentName, skill, task, answer } = req.body;

  if (!studentName || !skill || !task || !answer) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    // Step 1: AI evaluates the answer
    const evaluation = await chatCompletion([
      {
        role: 'system',
        content: 'You are a fair and encouraging technical evaluator for BTech students. Return ONLY valid JSON on a single line, no markdown.',
      },
      {
        role: 'user',
        content: `Evaluate this ${skill} answer for a BTech student fairly.

Task: ${task}
Student Answer: ${answer}

Return ONLY this JSON:
{
  "score": 75,
  "grade": "Intermediate",
  "summary": "One sentence overall verdict",
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2"],
  "concepts": ["concept1", "concept2", "concept3"]
}

Grade must be one of: Beginner, Intermediate, Advanced, Expert`,
      },
    ]);

    // Step 2: Save to MongoDB
    const cardId = generateCardId(studentName, skill);
    const result = await Result.create({
      studentName,
      skill,
      task,
      answer,
      score:        evaluation.score,
      grade:        evaluation.grade,
      summary:      evaluation.summary,
      strengths:    evaluation.strengths,
      improvements: evaluation.improvements,
      concepts:     evaluation.concepts,
      cardId,
    });

    res.json({ ...evaluation, cardId, resultId: result._id });
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: 'Failed to evaluate answer' });
  }
});

// GET /api/result/card/:cardId
// Returns a public skill card by cardId
router.get('/card/:cardId', async (req, res) => {
  try {
    const result = await Result.findOne({ cardId: req.params.cardId }).select(
      '-answer -task -__v'
    );
    if (!result) return res.status(404).json({ error: 'Card not found' });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/result/history?name=Ravi Kumar
// Returns all results for a student (by name)
router.get('/history', async (req, res) => {
  const { name } = req.query;
  if (!name) return res.status(400).json({ error: 'Name is required' });

  try {
    const results = await Result.find({ studentName: name })
      .sort({ createdAt: -1 })
      .select('-answer -task -__v');
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
