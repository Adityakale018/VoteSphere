const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  age: { type: Number, required: true, min: 18, max: 120 },
  email: { type: String, trim: true, lowercase: true, maxlength: 254 },
  mobile: { type: String, required: true, match: /^\\d{10}$/ },
  address: { type: String, required: true, trim: true, maxlength: 250 },
  // Used as the login identifier in this demonstration app. Never return it from APIs.
  voterId: { type: String, required: true, unique: true, select: false, match: /^[A-Za-z0-9_-]{4,30}$/ },
  password: { type: String, required: true, minlength: 8, select: false },
  role: { type: String, enum: ['admin', 'voter'], default: 'voter' },
  isvoted: { type: Boolean, default: false },
}, { timestamps: true });

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparepassword = function comparepassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('user', userSchema);
