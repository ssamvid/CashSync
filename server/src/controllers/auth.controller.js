// Store registration, sign in and sign out (FR-01).
const Business = require('../models/business.model');
const User = require('../models/user.model');
const { accountError } = require('../services/account');
const { hashPassword, checkPassword } = require('../services/password');
const { startSession, endSession } = require('../services/session');

const MAX_TRIES = 5;
const LOCK_TIME = 15 * 60 * 1000;
// shortcut: failed sign-ins are counted in memory, move to MongoDB when more than one server runs
const failed = new Map();

const text = (value) => (typeof value === 'string' ? value.trim() : '');

// What the app may see about a user; never the password hash
const publicUser = (user, business) => ({
  name: user.name,
  email: user.email,
  role: user.role,
  business: business && { id: business._id, name: business.name },
});

// Creates a business and its owner, then signs the owner in
async function register(req, res) {
  const businessName = text(req.body?.businessName);
  const name = text(req.body?.name);
  const email = text(req.body?.email).toLowerCase();
  const password = req.body?.password;

  if (!businessName || businessName.length > 100) return res.status(400).json({ error: 'Enter your shop name' });
  const problem = accountError({ name, email, password });
  if (problem) return res.status(400).json({ error: problem });
  if (await User.exists({ email })) return res.status(409).json({ error: 'This email already has an account' });

  const passwordHash = await hashPassword(password);
  const business = await Business.create({ name: businessName });
  let user;
  try {
    user = await User.create({ name, email, passwordHash, role: 'owner', business: business._id });
  } catch (err) {
    await Business.deleteOne({ _id: business._id }); // do not leave a business without an owner
    if (err.code === 11000) return res.status(409).json({ error: 'This email already has an account' });
    throw err;
  }
  await startSession(res, user);
  res.status(201).json(publicUser(user, business));
}

async function login(req, res) {
  const email = text(req.body?.email).toLowerCase();
  const password = req.body?.password;
  if (!email || typeof password !== 'string' || !password || password.length > 128) {
    return res.status(400).json({ error: 'Enter your email and password' });
  }

  const tries = failed.get(email);
  if (tries?.until < Date.now()) failed.delete(email);
  else if (tries?.count >= MAX_TRIES) {
    return res.status(429).json({ error: 'Too many wrong tries. Wait 15 minutes and try again' });
  }

  const user = await User.findOne({ email }).populate('business');
  // Hash even when the email is unknown, so the reply time does not reveal who has an account
  const ok = user ? await checkPassword(password, user.passwordHash) : (await hashPassword(password), false);
  if (!ok || !user.active || (user.role !== 'super_admin' && !user.business?.active)) {
    if (failed.size > 10000) failed.clear();
    failed.set(email, { count: (failed.get(email)?.count ?? 0) + 1, until: Date.now() + LOCK_TIME });
    return res.status(401).json({ error: 'Wrong email or password' });
  }

  failed.delete(email);
  await startSession(res, user);
  res.json(publicUser(user, user.business));
}

async function logout(req, res) {
  await endSession(req, res);
  res.sendStatus(204);
}

function me(req, res) {
  res.json(publicUser(req.user, req.user.business));
}

module.exports = { register, login, logout, me };
