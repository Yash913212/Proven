const express = require('express');
const { chatCompletion } = require('../services/ai');
const router = express.Router();

// POST /api/challenge/generate
// Body: { skill: "JavaScript" }
router.post('/generate', async (req, res) => {
  const { skill } = req.body;

  if (!skill) {
    return res.status(400).json({ error: 'Skill is required' });
  }

  try {
    const parsed = await chatCompletion([
      {
        role: 'system',
        content: 'You are a technical interviewer for BTech students. Return ONLY valid JSON on a single line, no markdown, no extra text.',
      },
      {
        role: 'user',
        content: `Create a short ${skill} skill challenge for a BTech student. 
It must be completable in 5-8 minutes. Be specific — ask them to write real code or explain a real concept with an example.

Return ONLY this JSON format:
{
  "task": "full task description here",
  "hint": "helpful hint without giving the answer",
  "concepts": ["concept1", "concept2", "concept3"]
}`,
      },
    ]);
    res.json(parsed);
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: 'Failed to generate challenge' });
  }
});

// POST /api/challenge/quiz
// Body: { skill: "JavaScript" }
router.post('/quiz', async (req, res) => {
  const { skill } = req.body;

  if (!skill) {
    return res.status(400).json({ error: 'Skill is required' });
  }

  try {
    const quiz = await chatCompletion([
      {
        role: 'system',
        content: 'You generate skill quizzes. Return ONLY valid JSON on a single line, no markdown, no extra text.',
      },
      {
        role: 'user',
        content: `Create 10 quiz questions for ${skill} ordered from easy to hard.

Return ONLY this JSON format:
{
  "skill": "${skill}",
  "questions": [
    { 
      "difficulty": "Easy", 
      "question": "...", 
      "options": ["A", "B", "C", "D"], 
      "answer": 0 
    }
  ]
}

Questions should be practical, concise, and progressively harder.`,
      },
    ], 4096);

    res.json(quiz);
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: 'Failed to generate quiz' });
  }
});

module.exports = router;
