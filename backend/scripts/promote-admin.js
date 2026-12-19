require('dotenv').config();

const connectDB = require('../db');
const User = require('../models/user');

async function promoteAdmin() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) {
    throw new Error('Usage: node scripts/promote-admin.js user@example.com');
  }

  await connectDB();
  const user = await User.findOneAndUpdate(
    { email },
    { $set: { role: 'admin' } },
    { new: true, runValidators: true }
  ).select('name email role');

  if (!user) {
    throw new Error('No registered account was found with that email address.');
  }

  console.log(`Administrator role granted to ${user.email}.`);
}

promoteAdmin()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    const mongoose = require('mongoose');
    await mongoose.disconnect();
  });
