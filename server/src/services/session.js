// Starts, finds and ends sign-in sessions. The browser keeps the token in a cookie that page scripts cannot read.
const { createHash, randomBytes } = require('node:crypto');
const Session = require('../models/session.model');

const COOKIE = 'cashsync_session';
const WEEK = 7 * 24 * 60 * 60 * 1000;
const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' };

const hash = (token) => createHash('sha256').update(token).digest('hex');

function readToken(req) {
  return req.headers.cookie?.match(/(?:^|;\s*)cashsync_session=([^;]+)/)?.[1];
}

async function startSession(res, user) {
  const token = randomBytes(32).toString('hex');
  await Session.create({ tokenHash: hash(token), user: user._id, expiresAt: new Date(Date.now() + WEEK) });
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: WEEK });
}

async function findSessionUser(req) {
  const token = readToken(req);
  if (!token) return null;
  const session = await Session.findOne({ tokenHash: hash(token), expiresAt: { $gt: new Date() } })
    .populate({ path: 'user', populate: 'business' });
  return session?.user ?? null;
}

async function endSession(req, res) {
  const token = readToken(req);
  if (token) await Session.deleteOne({ tokenHash: hash(token) });
  res.clearCookie(COOKIE, cookieOptions);
}

module.exports = { startSession, findSessionUser, endSession };
