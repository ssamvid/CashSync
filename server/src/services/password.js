// Turns passwords into hashes, so the real password is never saved.
const { randomBytes, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');

const scryptAsync = promisify(scrypt);

async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const key = await scryptAsync(password, salt, 64);
  return `${salt}:${key.toString('hex')}`;
}

async function checkPassword(password, passwordHash) {
  const [salt, saved] = passwordHash.split(':');
  const key = await scryptAsync(password, salt, 64);
  return timingSafeEqual(key, Buffer.from(saved, 'hex'));
}

module.exports = { hashPassword, checkPassword };
