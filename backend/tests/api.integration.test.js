const {
  after,
  before,
  beforeEach,
  test,
} = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { MongoMemoryReplSet } = require('mongodb-memory-server-core');

// The test app must have a JWT secret before server.js is imported.
process.env.JWT_SECRET = 'votesphere-integration-test-secret-only';
process.env.NODE_ENV = 'test';

const { app } = require('../server');
const User = require('../models/user');
const Candidate = require('../models/candidate');

let replicaSet;
let httpServer;
let baseUrl;

async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const responseBody = await response.json().catch(() => null);
  return { status: response.status, body: responseBody };
}

function registrationPayload(voterId) {
  return {
    name: `Test ${voterId}`,
    age: 21,
    email: `${voterId.toLowerCase()}@example.test`,
    mobile: '9876543210',
    address: 'Test Address, Pune',
    voterId,
    password: 'Strong-Test-Password-123',
  };
}

async function createAccount(voterId, role = 'voter') {
  const registration = await apiRequest('/user/signup', {
    method: 'POST',
    body: registrationPayload(voterId),
  });

  assert.equal(registration.status, 201, JSON.stringify(registration.body));

  const userId = registration.body.user.id;
  if (role === 'admin') {
    await User.findByIdAndUpdate(userId, { $set: { role: 'admin' } });
  }

  const login = await apiRequest('/user/login', {
    method: 'POST',
    body: {
      voterId,
      password: 'Strong-Test-Password-123',
    },
  });

  assert.equal(login.status, 200, JSON.stringify(login.body));
  assert.equal(typeof login.body.token, 'string');

  return { id: userId, token: login.body.token };
}

async function createCandidate(adminToken, overrides = {}) {
  return apiRequest('/candidate', {
    method: 'POST',
    token: adminToken,
    body: {
      name: 'Candidate One',
      age: 35,
      party: 'Sample Party',
      ...overrides,
    },
  });
}

before(async () => {
  replicaSet = await MongoMemoryReplSet.create({
    replSet: {
      count: 1,
      storageEngine: 'wiredTiger',
    },
  });

  await mongoose.connect(replicaSet.getUri(), {
    dbName: 'votesphere_integration_tests',
  });

  // Ensure the unique Voter ID index exists before tests create accounts.
  await Promise.all([User.init(), Candidate.init()]);

  await new Promise((resolve, reject) => {
    httpServer = app.listen(0, '127.0.0.1', resolve);
    httpServer.once('error', reject);
  });

  baseUrl = `http://127.0.0.1:${httpServer.address().port}`;
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Candidate.deleteMany({}),
  ]);
});

after(async () => {
  if (httpServer) {
    await new Promise((resolve) => httpServer.close(resolve));
  }
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (replicaSet) {
    await replicaSet.stop();
  }
});

test('registration prevents self-assigned admin roles and profile responses hide credentials', async () => {
  const registration = await apiRequest('/user/signup', {
    method: 'POST',
    body: {
      ...registrationPayload('VOTER-TEST-001'),
      role: 'admin',
    },
  });

  assert.equal(registration.status, 201);
  assert.equal(registration.body.user.role, 'voter');
  assert.equal('password' in registration.body.user, false);
  assert.equal('voterId' in registration.body.user, false);

  const login = await apiRequest('/user/login', {
    method: 'POST',
    body: {
      voterId: 'VOTER-TEST-001',
      password: 'Strong-Test-Password-123',
    },
  });

  assert.equal(login.status, 200);
  assert.equal(typeof login.body.token, 'string');

  const profile = await apiRequest('/user/profile', {
    token: login.body.token,
  });

  assert.equal(profile.status, 200);
  assert.equal(profile.body.User.role, 'voter');
  assert.equal('password' in profile.body.User, false);
  assert.equal('voterId' in profile.body.User, false);

  const invalidLogin = await apiRequest('/user/login', {
    method: 'POST',
    body: {
      voterId: 'VOTER-TEST-001',
      password: 'incorrect-password',
    },
  });

  assert.equal(invalidLogin.status, 401);
});

test('registration rejects non-string falsy email values with HTTP 400', async () => {
  const invalidEmails = [
    ['VOTER-EMAIL-ZERO', 0],
    ['VOTER-EMAIL-FALSE', false],
  ];

  for (const [voterId, email] of invalidEmails) {
    const response = await apiRequest('/user/signup', {
      method: 'POST',
      body: {
        ...registrationPayload(voterId),
        email,
      },
    });

    assert.equal(response.status, 400, JSON.stringify(response.body));
    assert.equal(response.body.error, 'Validation failed.');
    assert.ok(response.body.details.some((detail) => detail.includes('Email address')));
    assert.equal(await User.exists({ voterId }), null);
  }
});

test('only an administrator can create candidates', async () => {
  const admin = await createAccount('ADMIN-TEST-001', 'admin');
  const voter = await createAccount('VOTER-TEST-002');

  const unauthenticatedRequest = await createCandidate('');
  assert.equal(unauthenticatedRequest.status, 401);

  const voterRequest = await createCandidate(voter.token);
  assert.equal(voterRequest.status, 403);
  assert.equal(voterRequest.body.error, 'Administrator access is required.');

  const adminRequest = await createCandidate(admin.token);
  assert.equal(adminRequest.status, 201);
  assert.equal(adminRequest.body.candidate.name, 'Candidate One');
});

test('candidate updates reject explicit null values with HTTP 400 and preserve the record', async () => {
  const admin = await createAccount('ADMIN-NULL-UPDATE', 'admin');
  const creation = await createCandidate(admin.token);
  assert.equal(creation.status, 201);
  const candidateId = creation.body.candidate._id;

  for (const field of ['name', 'age', 'party']) {
    const response = await apiRequest(`/candidate/${candidateId}`, {
      method: 'PUT',
      token: admin.token,
      body: { [field]: null },
    });

    assert.equal(response.status, 400, `${field}: ${JSON.stringify(response.body)}`);
    assert.equal(response.body.error, 'Validation failed.');
  }

  const storedCandidate = await Candidate.findById(candidateId).lean();
  assert.ok(storedCandidate);
  assert.equal(storedCandidate.name, 'Candidate One');
  assert.equal(storedCandidate.age, 35);
  assert.equal(storedCandidate.party, 'Sample Party');
  assert.equal(storedCandidate.voteCount, 0);
});

test('a voter can vote once and a second vote is rejected', async () => {
  const admin = await createAccount('ADMIN-TEST-002', 'admin');
  const voter = await createAccount('VOTER-TEST-003');

  const candidateCreation = await createCandidate(admin.token);
  assert.equal(candidateCreation.status, 201);
  const candidateId = candidateCreation.body.candidate._id;

  const firstVote = await apiRequest(`/candidate/vote/${candidateId}`, {
    method: 'POST',
    token: voter.token,
  });
  assert.equal(firstVote.status, 200);

  const secondVote = await apiRequest(`/candidate/vote/${candidateId}`, {
    method: 'POST',
    token: voter.token,
  });
  assert.equal(secondVote.status, 409);
  assert.equal(secondVote.body.error, 'You have already cast your vote.');

  const profile = await apiRequest('/user/profile', { token: voter.token });
  assert.equal(profile.body.User.isvoted, true);

  const results = await apiRequest('/candidate/vote/count');
  assert.equal(results.status, 200);
  assert.equal(results.body.length, 1);
  assert.equal(results.body[0].count, 1);

  const candidateList = await apiRequest('/candidate/candidates', {
    token: voter.token,
  });
  assert.equal(candidateList.status, 200);
  assert.equal('votes' in candidateList.body[0], false);
});

test('administrator accounts cannot cast votes', async () => {
  const admin = await createAccount('ADMIN-TEST-003', 'admin');
  const candidateCreation = await createCandidate(admin.token);
  const candidateId = candidateCreation.body.candidate._id;

  const voteAttempt = await apiRequest(`/candidate/vote/${candidateId}`, {
    method: 'POST',
    token: admin.token,
  });

  assert.equal(voteAttempt.status, 403);
  assert.equal(voteAttempt.body.error, 'Administrator accounts cannot cast votes.');
});

test('protected routes reject missing tokens and invalid candidate IDs', async () => {
  const missingToken = await apiRequest('/candidate/candidates');
  assert.equal(missingToken.status, 401);

  const voter = await createAccount('VOTER-TEST-004');
  const invalidCandidateId = await apiRequest('/candidate/vote/not-a-valid-id', {
    method: 'POST',
    token: voter.token,
  });

  assert.equal(invalidCandidateId.status, 400);
});
