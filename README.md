# VoteSphere

VoteSphere is a MERN-based online voting application for a college, club, team, or other organisation.

> **Project scope:** This is a learning and demonstration project for small organisational elections. It is not certified or suitable for government or public elections.

## Problem statement

Small organisations may rely on paper ballots, spreadsheets, or informal polls to run internal elections. These approaches can make it difficult to control who is allowed to vote, prevent repeat submissions, count votes consistently, and publish results.

VoteSphere provides one centralised application for a single organisational election: an administrator manages candidate records, registered voters sign in using an organisation-issued Voter ID, each voter can submit one ballot, and the application calculates aggregate results.

The backend is responsible for authentication, role checks, validation, and vote recording. The frontend is not treated as a security boundary.

## Features

- Voter registration and login using an organisation-issued Voter ID and password.
- Password hashing with bcrypt and JWT-based authentication.
- Database-backed administrator authorization.
- Admin-only candidate creation, editing, and deletion.
- Server-side validation of voter, candidate, and login inputs.
- One-vote-per-account enforcement with a MongoDB transaction.
- Aggregate results page; voter IDs are not sent in candidate or results API responses.
- Health-check endpoint and consistent API error responses.

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router, Axios, Tailwind CSS |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Tests | Node.js built-in test runner |

## Architecture

```text
React + Vite browser client
          |
        Axios
          |
     Express REST API
      /     |      \
   JWT   Validation  Role checks
          |
       Mongoose
          |
       MongoDB
```

The API checks the authenticated user and validates the request before modifying data. The vote operation updates the voter's `isvoted` status and records the selected candidate's ballot in the same MongoDB transaction.

## Local setup

### Prerequisites

- Node.js 20 or later and npm.
- A MongoDB deployment that supports transactions. MongoDB Atlas is the easiest option for this project. A standalone local MongoDB server does **not** support multi-document transactions unless configured as a replica set.

### 1. Configure the backend

From the repository root:

```bash
cd backend
npm install
cp .env.example .env
```

Set the following values in `backend/.env`:

| Variable | Description |
|---|---|
| `PORT` | API port; defaults to `3000`. |
| `MONGODB_URL` | MongoDB Atlas/replica-set connection string. |
| `JWT_SECRET` | Long, random secret used to sign tokens. |
| `CLIENT_ORIGIN` | Frontend origin allowed by the API, e.g. `http://localhost:5173`. |

Run the backend tests and start the API:

```bash
npm test
npm start
```

The API health check is available at `http://localhost:3000/health`.

### 2. Configure the frontend

Open a second terminal from the repository root:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_URL=http://localhost:3000` in `frontend/.env`, then open the Vite URL printed in the terminal (normally `http://localhost:5173`).

### 3. Create the first administrator

1. Register an account in the frontend. Use the same organisation-issued Voter ID that you registered with.
2. From the backend directory, run:

```bash
node scripts/promote-admin.js STUDENT-2027-001
```

The script updates the matching registered account to the `admin` role. Do not expose this operation as a public API. Public registration always creates a normal voter account; the client cannot self-assign an admin role.

### 4. Add candidates and test voting

Sign in with that administrator account and add candidates from the admin panel. Register separate test voter accounts using organisation-issued sample IDs (for example, `STUDENT-2027-001`), then sign in as a voter and cast a ballot.

**Use test data only.** Do not enter real Aadhaar numbers, government ID numbers, or real personal information. VoteSphere does not verify a person's identity or connect to any government identity service.

## API overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/health` | Public | API health check |
| POST | `/user/signup` | Public | Register a voter |
| POST | `/user/login` | Public | Sign in and receive a JWT |
| GET | `/user/profile` | Authenticated | Read the current user's safe profile |
| PUT | `/user/profile/password` | Authenticated | Change password |
| DELETE | `/user/:id` | Admin | Delete a user account |
| POST | `/candidate` | Admin | Add a candidate |
| GET | `/candidate/candidates` | Authenticated | List candidates without ballot identifiers |
| POST | `/candidate/vote/:candidateID` | Voter | Cast one vote |
| GET | `/candidate/vote/count` | Public | Read aggregate candidate totals |
| PUT | `/candidate/:candidateID` | Admin | Update candidate details |
| DELETE | `/candidate/:candidateID` | Admin | Delete a candidate |

Protected endpoints require an HTTP header in this form:

```http
Authorization: Bearer <jwt-token>
```

## Testing

Run the backend test suite:

```bash
cd backend
npm install
npm test
```

The automated suite currently contains 16 tests. The latest GitHub Actions run passed all 16 backend tests, and the frontend production build also passed. Regression coverage includes non-string falsy email values (`0` and `false`) and explicit `null` values for candidate update fields; the API returns HTTP 400 and leaves the candidate record unchanged.

The automated suite contains:

- Unit tests for registration, login, candidate input, and MongoDB ObjectId validation.
- API integration tests for registration, login, safe profile responses, admin-only candidate management, protected routes, successful voting, duplicate-vote rejection, and administrator vote restrictions.

The API integration tests use `mongodb-memory-server-core` to start a temporary MongoDB replica set. This supports the transaction used by the voting endpoint and keeps test records separate from your MongoDB Atlas database. The first test run may download a MongoDB server binary, so an internet connection is required.

### Manual verification reported by the project owner

The project owner previously reported testing the running application and confirming:
- An administrator could sign in and add three candidates.
- Two separate voter accounts could each cast a vote, and the results total increased accordingly.
- A voter attempting to vote a second time was blocked.
- A normal voter visiting `/admin` was redirected to the dashboard.
- A direct voter-token request to create a candidate returned HTTP 403 with `Administrator access is required.`

These are manual results reported by the project owner, separate from the automated test suite. Repeat them against the final local environment before submission if any application or environment changes have been made.

## Screenshots and demo

The following screenshots show the main VoteSphere application flows.

### 1. Landing page

![VoteSphere landing page](docs/screenshots/01-landing.png)

### 2. Voter dashboard

![VoteSphere voter dashboard](docs/screenshots/02-voter-dashboard.png)

### 3. Admin candidate management

![VoteSphere admin candidate management](docs/screenshots/03-admin-candidates.png)

### 4. Vote confirmation

![VoteSphere vote confirmation](docs/screenshots/04-vote-confirmation.png)

### 5. Election results

![VoteSphere election results](docs/screenshots/05-results.png)

**Demo:** A live deployment link will be added here after a working deployment is available.

## AI assistance and Code0 usage log

### Actual AI assistance used during development

ChatGPT was used as an AI assistant during development and troubleshooting. The activities below describe work that was actually completed; they are not represented as Code0 extension interactions.

| Activity | AI assistance used | Changes or decisions made | Independent verification / evidence |
|---|---|---|---|
| 1. Authentication and authorization | Reviewed the JWT authentication flow, role checks, and API access controls. | Public registration assigns the voter role; administrator access is checked by the backend; user profile responses omit credentials and Voter IDs. | `backend/tests/api.integration.test.js` covers self-assigned admin prevention, safe profile responses, and admin-only candidate creation. The project owner also reported a direct voter API request returned HTTP 403. |
| 2. One-vote enforcement | Reviewed the voting flow and ways to prevent repeat submissions. | The vote operation uses a MongoDB transaction to update the voter's voting status and record the candidate's ballot together. | `backend/tests/api.integration.test.js` checks that the first vote succeeds, a second vote receives HTTP 409, and aggregate results count the ballot once. |
| 3. Validation and automated testing | Helped identify validation cases and expand API-level test coverage. | Added registration, login, candidate, and MongoDB ObjectId validation tests, plus integration tests for authentication, roles, voting, and later email/null regression cases. | The project owner ran `npm test`: 16 tests passed and 0 failed. GitHub Actions also passed all 16 backend tests. |
| 4. Dependency and CI troubleshooting | Helped diagnose the package manifest/lockfile mismatch and the npm audit endpoint issue. | Regenerated the backend lockfile and moved the local npm CLI to version 11.21.3. | The project owner reported `npm audit` found 0 vulnerabilities and all 16 backend tests passed locally. GitHub Actions run #29 also passed the backend tests and frontend production build. |
| 5. Documentation and project scope | Reviewed the project explanation, setup steps, API overview, test instructions, and security limitations. | Documented the small-organisational-election use case, setup and admin bootstrap steps, test coverage, and limitations such as no government identity verification or cryptographic ballot anonymity. | The README contains the setup, API, testing, and limitations sections; the project owner should review these instructions against the final app before submission. |

### Code0 VS Code extension evidence required by the assessment

The activities above document ChatGPT assistance, not Code0 usage. Code0 extension interactions have not yet been evidenced in this README. Because the assessment specifically requests 3–5 real Code0 activities, use the Code0 extension in VS Code before submission and replace or supplement the table below with your actual prompts, outputs, changes, and verification. Do not claim a Code0 activity unless you personally performed it.

| # | Prompt / task given to CodeZero (summary) | What CodeZero suggested | What I accepted, rejected, or changed | How I independently verified it |
|---|---|---|---|---|
| 1 | Read-only security review of the working tree: inspect JWT verification, admin authorization, public registration, and whether a normal voter can access admin APIs; report evidence and suggested fixes without changing files. | CodeZero reported that JWT verification uses the configured secret and tokens expire after 12 hours; admin middleware checks the user's current database role; voter registration forces the `voter` role; candidate create/edit/delete and user deletion require authentication plus admin authorization. It also identified that signup validates the format of a supplied Voter ID but does not verify eligibility against an authoritative voter roll or pre-issued credential list. | Kept this as a read-only review; no code changes were made. The eligibility limitation is consistent with VoteSphere's documented demo scope and must not be represented as real voter identity verification. | The review inspected `backend/jwt.js`, `backend/middleware/requireAdmin.js`, `backend/routes/userRoutes.js`, `backend/routes/candidateRoutes.js`, `backend/utils/validation.js`, and `backend/tests/api.integration.test.js`. It reported no working-tree changes and no files modified. |
| 2 | Read-only review of the voting API and MongoDB transaction logic: inspect repeat votes, concurrent requests, atomicity, rollback behavior, administrator voting restrictions, and deployment edge cases; recommend additional tests without modifying files. | CodeZero reported that the route checks the voter's role and `isvoted` state, conditionally updates the user, and performs the user update and candidate ballot/count update in one MongoDB transaction. It noted that transaction support requires a replica set or sharded cluster; the production DB connection does not explicitly validate topology. It also identified missing concurrent-vote tests, no database-wide ballot uniqueness constraint independent of the API route, a candidate-deletion edge case that may be reported as HTTP 409, and ambiguous commit/network failures where HTTP 500 may not prove the vote was not committed. | Kept this as a read-only review; no application files were changed. The findings are recorded as review observations and test recommendations, not as proof that untested concurrent/failure scenarios have passed. | CodeZero reviewed `backend/routes/candidateRoutes.js`, `backend/models/user.js`, `backend/models/candidate.js`, `backend/db.js`, and `backend/tests/api.integration.test.js`. It reported no backend working-tree changes and no modifications. Existing tests cover sequential duplicate voting and administrator vote rejection; concurrent requests and forced transaction failure remain recommended additional tests. |
| 3 | Read-only review of backend validation and test coverage: inspect registration, duplicate Voter IDs, login, candidate create/update, MongoDB ObjectIds, JWT failures, and admin authorization; propose test cases and expected HTTP statuses without modifying files. | CodeZero identified two possible 500-status validation paths: falsy non-string email values such as `0` or `false` can pass registration validation and fail during email normalization; explicit `null` candidate update fields can bypass the nullish-coalescing pre-validation fallback and later fail Mongoose validation. It also identified missing API-level coverage for duplicate registration, malformed/unknown login, invalid candidate updates, nonexistent IDs, invalid/expired JWTs, and voter denial on other admin mutations. | The CodeZero review itself was read-only and made no changes. In response to its findings, the email validator now rejects non-string values such as `0` and `false`, validators safely normalize non-object payloads, and candidate updates validate supplied values as-is so explicit `null` fields return HTTP 400. Mongoose validation/cast failures during candidate updates are also mapped to HTTP 400. Regression tests were added for these cases. | CodeZero reviewed `backend/utils/validation.js`, `backend/routes/userRoutes.js`, `backend/models/user.js`, `backend/routes/candidateRoutes.js`, `backend/jwt.js`, `backend/middleware/requireAdmin.js`, and `backend/tests/api.integration.test.js`. It reported no backend working-tree changes. Its recommended status expectations include 400 for invalid payloads, 401 for invalid authentication, 403 for valid voter tokens on admin mutations, 404 for valid-format but missing records, and 409 for duplicate Voter IDs. |
## Important limitations

- This MVP represents one organisational election per application instance; it does not yet model multiple concurrent elections.
- The voter ID is an organisation-issued demo identifier, not proof of identity.
- Ballots are associated with voter records in the database to enforce the one-vote rule; the system does not provide cryptographic ballot anonymity or end-to-end verifiability.
- There is no independent security audit, election certification, formal identity verification, or government integration.
- Production use would require threat modelling, a privacy/legal review, integration and security testing, auditability, operational monitoring, and independent assessment.

## License

No open-source license has been selected yet.
