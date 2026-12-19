const mongoose = require('mongoose');

function normalizeObject(data) {
  return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
}

function validateRegistration(data = {}) {
  data = normalizeObject(data);
  const errors = [];
  if (typeof data.name !== 'string' || !data.name.trim() || data.name.trim().length > 80) {
    errors.push('Name is required and must be at most 80 characters.');
  }
  const age = Number(data.age);
  if (!Number.isInteger(age) || age < 18 || age > 120) {
    errors.push('Age must be a whole number between 18 and 120.');
  }
  if (typeof data.mobile !== 'string' || !/^\d{10}$/.test(data.mobile)) {
    errors.push('Mobile number must contain exactly 10 digits.');
  }
  if (typeof data.address !== 'string' || !data.address.trim() || data.address.trim().length > 250) {
    errors.push('Address is required and must be at most 250 characters.');
  }
  if (typeof data.voterId !== 'string' || !/^[A-Za-z0-9_-]{4,30}$/.test(data.voterId)) {
    errors.push('Voter ID must be 4-30 characters and use only letters, numbers, hyphens, or underscores.');
  }
  if (typeof data.password !== 'string' || data.password.length < 8) {
    errors.push('Password must contain at least 8 characters.');
  }
  const emailIsOmitted = data.email === undefined || data.email === null || data.email === '';
  if (!emailIsOmitted && (typeof data.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))) {
    errors.push('Email address is invalid.');
  }
  return errors;
}

function validateLogin(data = {}) {
  data = normalizeObject(data);
  const errors = [];
  if (typeof data.voterId !== 'string' || !/^[A-Za-z0-9_-]{4,30}$/.test(data.voterId)) {
    errors.push('Voter ID must be 4-30 characters and use only letters, numbers, hyphens, or underscores.');
  }
  if (typeof data.password !== 'string' || !data.password) {
    errors.push('Password is required.');
  }
  return errors;
}

function validateCandidate(data = {}) {
  data = normalizeObject(data);
  const errors = [];
  if (typeof data.name !== 'string' || !data.name.trim() || data.name.trim().length > 80) {
    errors.push('Candidate name is required and must be at most 80 characters.');
  }
  if (typeof data.party !== 'string' || !data.party.trim() || data.party.trim().length > 100) {
    errors.push('Party or group name is required and must be at most 100 characters.');
  }
  const age = Number(data.age);
  if (!Number.isInteger(age) || age < 18 || age > 120) {
    errors.push('Candidate age must be a whole number between 18 and 120.');
  }
  return errors;
}

function isValidObjectId(id) {
  return mongoose.isValidObjectId(id);
}

module.exports = { validateRegistration, validateLogin, validateCandidate, isValidObjectId };
