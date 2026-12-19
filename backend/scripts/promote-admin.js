require('dotenv').config();

const connectDB = require('../db');
const User = require('../models/user');

async function promoteAdmin() {
  const voterId = process.argv[2]?.trim();
  if (!voterId) {
    throw new Error('Usage: node scripts/promote-admin.js STUDENT-2027-001');
  }

  await connectDB();
  const user = await User.findOneAndUpdate(
    { voterId },
    { $set: { role: 'admin' } },
    { new: true, runValidators: true }
  ).select('name voterId role');

  if (!user) {
    throw new Error('No registered account was found with that Voter ID.');
  }

  console.log(`Administrator role granted to voter account ${user.name}.`);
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
