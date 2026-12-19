const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  age: { type: Number, required: true, min: 18, max: 120 },
  party: { type: String, required: true, trim: true, maxlength: 100 },
  votes: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    votedAt: { type: Date, default: Date.now },
  }],
  voteCount: { type: Number, default: 0, min: 0 },
}, { timestamps: true });

module.exports = mongoose.model('candidate', candidateSchema);
