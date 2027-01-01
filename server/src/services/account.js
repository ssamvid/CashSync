// The rules for a new account, used by registration and by the create-owner command.
function accountError({ name, email, password }) {
  if (!name || name.length > 100) return 'Enter your name';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return 'Enter a valid email';
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    return 'Use a password of 8 to 128 characters';
  }
  return null;
}

module.exports = { accountError };
