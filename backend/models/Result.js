const mongoose = require('mongoose');

const ResultSchema = new mongoose.Schema(
  {
    studentName: { type: String, required: true },
    skill:       { type: String, required: true },
    task:        { type: String, required: true },
    answer:      { type: String, required: true },
    score:       { type: Number, required: true },
    grade:       { type: String, required: true },
    summary:     { type: String },
    strengths:   [String],
    improvements:[String],
    concepts:    [String],
    cardId:      { type: String, unique: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Result', ResultSchema);
