const { findSessionUser } = require('../services/session');

// Lets a request through only when the user is signed in and their account and business are active (FR-01)
async function requireLogin(req, res, next) {
  const user = await findSessionUser(req);
  if (!user?.active || (user.role !== 'super_admin' && !user.business?.active)) {
    return res.status(401).json({ error: 'Please sign in' });
  }
  req.user = user;
  next();
}

module.exports = requireLogin;
