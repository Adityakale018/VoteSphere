const test = require('node:test');
const assert = require('node:assert/strict');
const {
  validateRegistration,
  validateLogin,
  validateCandidate,
  isValidObjectId,
} = require('../utils/validation');

const validRegistration = {
  name: 'Test Voter',
  age: 21,
  mobile: '9876543210',
  address: 'Pune, Maharashtra',
  voterId: 'student-2027',
  password: 'strong-pass-123',
  email: 'voter@example.com',
};

test('accepts valid registration input', () => {
  assert.deepEqual(validateRegistration(validRegistration), []);
});

test('rejects underage registration and malformed identifiers', () => {
  const errors = validateRegistration({
    ...validRegistration,
    age: 17,
    mobile: '123',
    voterId: 'abc',
  });
  assert.ok(errors.some((error) => error.includes('Age')));
  assert.ok(errors.some((error) => error.includes('Mobile')));
  assert.ok(errors.some((error) => error.includes('Voter ID')));
});

test('rejects passwords shorter than eight characters', () => {
  const errors = validateRegistration({ ...validRegistration, password: 'short' });
  assert.ok(errors.some((error) => error.includes('Password')));
});

test('rejects non-string optional email values', () => {
  for (const email of [0, false]) {
    const errors = validateRegistration({ ...validRegistration, email });
    assert.ok(errors.some((error) => error.includes('Email address')));
  }
});

test('allows an omitted or empty optional email', () => {
  assert.deepEqual(validateRegistration({ ...validRegistration, email: undefined }), []);
  assert.deepEqual(validateRegistration({ ...validRegistration, email: '' }), []);
});

test('rejects non-object validation payloads without throwing', () => {
  assert.ok(validateRegistration(null).length > 0);
  assert.ok(validateLogin(null).length > 0);
  assert.ok(validateCandidate(null).length > 0);
});

test('validates login payload', () => {
  assert.deepEqual(validateLogin({ voterId: validRegistration.voterId, password: 'x' }), []);
  assert.equal(validateLogin({ voterId: 'bad', password: '' }).length, 2);
});

test('validates candidate data', () => {
  assert.deepEqual(validateCandidate({ name: 'Candidate A', age: 35, party: 'Group A' }), []);
  assert.ok(validateCandidate({ name: '', age: 12, party: '' }).length >= 3);
});

test('validates MongoDB object identifiers', () => {
  assert.equal(isValidObjectId('507f1f77bcf86cd799439011'), true);
  assert.equal(isValidObjectId('not-an-id'), false);
});
