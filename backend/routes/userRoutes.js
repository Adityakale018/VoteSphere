const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const User = require('../models/user');
const { jwtMiddleware } = require('../jwt');
const requireAdmin = require('../middleware/requireAdmin');
const { validateRegistration, validateLogin, isValidObjectId } = require('../utils/validation');

function safeUser(user) {
  return {
    id: user.id,
    name: user.name,
    age: user.age,
    email: user.email,
    mobile: user.mobile,
    address: user.address,
    role: user.role,
    isvoted: user.isvoted,
  };
}

router.post('/signup', async (req, res) => {
  const errors = validateRegistration(req.body);
  if (errors.length) return res.status(400).json({ error: 'Validation failed.', details: errors });

  try {
    const { name, age, email, mobile, address, aadharNumber, password } = req.body;
    const newUser = await User.create({
      name: name.trim(),
      age: Number(age),
      email: email?.trim().toLowerCase(),
      mobile,
      address: address.trim(),
      aadharNumber,
      password,
      // Public registration can never assign privileged roles.
      role: 'voter',
    });

    return res.status(201).json({
      message: 'Account created successfully.',
      user: safeUser(newUser),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'An account already exists with that Aadhaar number.' });
    }
    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({ error: 'Submitted registration data is invalid.' });
    }
    return res.status(500).json({ error: 'Unable to create account.' });
  }
});

router.post('/login', async (req, res) => {
  const errors = validateLogin(req.body);
  if (errors.length) return res.status(400).json({ error: 'Validation failed.', details: errors });

  try {
    const { aadharNumber, password } = req.body;
    const existingUser = await User.findOne({ aadharNumber }).select('+password +aadharNumber');
    if (!existingUser || !(await existingUser.comparepassword(password))) {
      return res.status(401).json({ error: 'Invalid login credentials.' });
    }

    const token = require('../jwt').generateToken({ id: existingUser.id });
    return res.status(200).json({ token });
  } catch {
    return res.status(500).json({ error: 'Unable to sign in.' });
  }
});

router.get('/profile', jwtMiddleware, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.id).select('-password -aadharNumber');
    if (!currentUser) return res.status(404).json({ error: 'User account was not found.' });
    return res.status(200).json({ User: safeUser(currentUser) });
  } catch {
    return res.status(500).json({ error: 'Unable to load profile.' });
  }
});

router.put('/profile/password', jwtMiddleware, async (req, res) => {
  const { currentpassword, newpassword } = req.body || {};
  if (typeof currentpassword !== 'string' || typeof newpassword !== 'string' || newpassword.length < 8) {
    return res.status(400).json({ error: 'Provide your current password and a new password of at least 8 characters.' });
  }

  try {
    const currentUser = await User.findById(req.user.id).select('+password');
    if (!currentUser) return res.status(404).json({ error: 'User account was not found.' });
    if (!(await currentUser.comparepassword(currentpassword))) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }

    currentUser.password = newpassword;
    await currentUser.save();
    return res.status(200).json({ message: 'Password updated successfully.' });
  } catch {
    return res.status(500).json({ error: 'Unable to update password.' });
  }
});

// Administrative user deletion is authenticated and role-protected.
router.delete('/:id', jwtMiddleware, requireAdmin, async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid user ID.' });
  }
  if (req.params.id === req.user.id) {
    return res.status(400).json({ error: 'Administrators cannot delete their own account through this endpoint.' });
  }

  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);
    if (!deletedUser) return res.status(404).json({ error: 'User account was not found.' });
    return res.status(200).json({ message: 'User deleted successfully.' });
  } catch {
    return res.status(500).json({ error: 'Unable to delete user.' });
  }
});

module.exports = router;
