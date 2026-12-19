const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const Candidate = require('../models/candidate');
const User = require('../models/user');
const { jwtMiddleware } = require('../jwt');
const requireAdmin = require('../middleware/requireAdmin');
const { validateCandidate, isValidObjectId } = require('../utils/validation');

router.post('/', jwtMiddleware, requireAdmin, async (req, res) => {
  const errors = validateCandidate(req.body);
  if (errors.length) return res.status(400).json({ error: 'Validation failed.', details: errors });

  try {
    const { name, age, party } = req.body;
    const newCandidate = await Candidate.create({ name: name.trim(), age: Number(age), party: party.trim() });
    return res.status(201).json({ candidate: newCandidate });
  } catch {
    return res.status(500).json({ error: 'Unable to create candidate.' });
  }
});

router.get('/candidates', jwtMiddleware, async (req, res) => {
  try {
    // Never expose voter identifiers or the embedded ballot list to the client.
    const candidates = await Candidate.find().select('-votes').sort({ name: 1 });
    return res.status(200).json(candidates);
  } catch {
    return res.status(500).json({ error: 'Unable to load candidates.' });
  }
});

router.post('/vote/:candidateID', jwtMiddleware, async (req, res) => {
  const { candidateID } = req.params;
  if (!isValidObjectId(candidateID)) {
    return res.status(400).json({ error: 'Invalid candidate ID.' });
  }

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const voter = await User.findById(req.user.id).session(session);
      if (!voter) {
        const error = new Error('User account was not found.');
        error.status = 404;
        throw error;
      }
      if (voter.role !== 'voter') {
        const error = new Error('Administrator accounts cannot cast votes.');
        error.status = 403;
        throw error;
      }
      if (voter.isvoted) {
        const error = new Error('You have already cast your vote.');
        error.status = 409;
        throw error;
      }

      const targetCandidate = await Candidate.findById(candidateID).session(session);
      if (!targetCandidate) {
        const error = new Error('Candidate was not found.');
        error.status = 404;
        throw error;
      }

      // The user update and candidate ballot update commit or roll back together.
      const voterUpdate = await User.updateOne(
        { _id: voter._id, role: 'voter', isvoted: false },
        { $set: { isvoted: true } },
        { session }
      );
      if (voterUpdate.modifiedCount !== 1) {
        const error = new Error('You have already cast your vote.');
        error.status = 409;
        throw error;
      }

      const ballotUpdate = await Candidate.updateOne(
        { _id: targetCandidate._id, 'votes.user': { $ne: voter._id } },
        { $push: { votes: { user: voter._id } }, $inc: { voteCount: 1 } },
        { session }
      );
      if (ballotUpdate.modifiedCount !== 1) {
        const error = new Error('This account has already been recorded for a ballot.');
        error.status = 409;
        throw error;
      }
    });

    return res.status(200).json({ message: 'Your vote has been recorded successfully.' });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ error: error.message });
    console.error('Vote transaction failed:', error.message);
    return res.status(500).json({
      error: 'Unable to record vote. Please try again.',
      detail: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  } finally {
    await session.endSession();
  }
});

router.get('/vote/count', async (req, res) => {
  try {
    const candidates = await Candidate.find().select('name party voteCount').sort({ voteCount: -1, name: 1 });
    return res.status(200).json(candidates.map((item) => ({
      name: item.name,
      party: item.party,
      count: item.voteCount,
    })));
  } catch {
    return res.status(500).json({ error: 'Unable to calculate results.' });
  }
});

router.put('/:candidateID', jwtMiddleware, requireAdmin, async (req, res) => {
  if (!isValidObjectId(req.params.candidateID)) {
    return res.status(400).json({ error: 'Invalid candidate ID.' });
  }

  const allowed = {};
  for (const key of ['name', 'age', 'party']) {
    if (Object.hasOwn(req.body || {}, key)) allowed[key] = req.body[key];
  }
  if (Object.keys(allowed).length === 0) {
    return res.status(400).json({ error: 'Provide at least one candidate field to update.' });
  }

  // Validate every supplied value as-is. Using ?? here would replace explicit nulls
  // with valid defaults, allowing invalid values to reach Mongoose and become HTTP 500s.
  const validationInput = {
    name: Object.hasOwn(allowed, 'name') ? allowed.name : 'Valid Name',
    age: Object.hasOwn(allowed, 'age') ? allowed.age : 18,
    party: Object.hasOwn(allowed, 'party') ? allowed.party : 'Valid Party',
  };
  const errors = validateCandidate(validationInput);
  if (errors.length) return res.status(400).json({ error: 'Validation failed.', details: errors });

  try {
    if (allowed.age !== undefined) allowed.age = Number(allowed.age);
    const updated = await Candidate.findByIdAndUpdate(req.params.candidateID, allowed, {
      new: true,
      runValidators: true,
      projection: { votes: 0 },
    });
    if (!updated) return res.status(404).json({ error: 'Candidate was not found.' });
    return res.status(200).json({ candidate: updated });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
      return res.status(400).json({ error: 'Validation failed.' });
    }
    return res.status(500).json({ error: 'Unable to update candidate.' });
  }
});

router.delete('/:candidateID', jwtMiddleware, requireAdmin, async (req, res) => {
  if (!isValidObjectId(req.params.candidateID)) {
    return res.status(400).json({ error: 'Invalid candidate ID.' });
  }
  try {
    const deleted = await Candidate.findByIdAndDelete(req.params.candidateID);
    if (!deleted) return res.status(404).json({ error: 'Candidate was not found.' });
    return res.status(200).json({ message: 'Candidate deleted successfully.' });
  } catch {
    return res.status(500).json({ error: 'Unable to delete candidate.' });
  }
});

module.exports = router;
