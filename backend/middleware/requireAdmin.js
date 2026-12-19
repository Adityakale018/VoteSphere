const User = require('../models/user');

async function requireAdmin(req, res, next) {
  try {
    const currentUser = await User.findById(req.user.id).select('role');
    if (!currentUser) {
      return res.status(401).json({ error: 'User account was not found.' });
    }
    if (currentUser.role !== 'admin') {
      return res.status(403).json({ error: 'Administrator access is required.' });
    }
    req.currentUser = currentUser;
    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = requireAdmin;
