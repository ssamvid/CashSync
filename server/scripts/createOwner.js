// Creates the owner login for a business that is already in the database but has no owner.
// Run in the server folder: npm run create-owner
const { createInterface } = require('node:readline/promises');
const { Writable } = require('node:stream');
const mongoose = require('mongoose');
const Business = require('../src/models/business.model');
const User = require('../src/models/user.model');
const { accountError } = require('../src/services/account');
const { hashPassword } = require('../src/services/password');

async function main() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cashsync', { serverSelectionTimeoutMS: 5000 });

  let hidden = false;
  const output = new Writable({
    write(chunk, encoding, done) {
      if (!hidden) process.stdout.write(chunk);
      done();
    },
  });
  const rl = createInterface({ input: process.stdin, output, terminal: true });
  rl.on('SIGINT', () => process.exit(1));

  const shop = (await rl.question('Shop name (press Enter for CashSync): ')).trim() || 'CashSync';
  const found = await Business.find({ name: shop });
  if (found.length !== 1) throw new Error(`Found ${found.length} shops called "${shop}", expected 1`);
  const [business] = found;
  if (await User.exists({ business: business._id, role: 'owner' })) throw new Error(`${shop} already has an owner login`);

  const name = (await rl.question('Your name: ')).trim();
  const email = (await rl.question('Email: ')).trim().toLowerCase();
  const askHidden = async (label) => {
    process.stdout.write(label);
    hidden = true;
    const answer = await rl.question('');
    hidden = false;
    process.stdout.write('\n');
    return answer;
  };
  const password = await askHidden('Password (hidden while you type): ');
  const again = await askHidden('Same password again: ');
  rl.close();

  const problem = accountError({ name, email, password });
  if (problem) throw new Error(problem);
  if (password !== again) throw new Error('The two passwords are not the same');
  if (await User.exists({ email })) throw new Error('This email already has an account');

  await User.create({ name, email, passwordHash: await hashPassword(password), role: 'owner', business: business._id });
  console.log(`Done. Sign in to ${shop} with ${email}`);
}

main()
  .catch((err) => { console.log(`Not created: ${err.message}`); process.exitCode = 1; })
  .finally(async () => { await mongoose.disconnect(); process.stdin.destroy(); });
