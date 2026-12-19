# VoteSphere

A MERN-based online voting platform for colleges, clubs, teams, and other organisations.

> **Scope:** VoteSphere is an educational and organisational election application. It is not certified or designed for government or public elections.

## Problem statement

Small organisations often manage elections using paper ballots, spreadsheets, or informal online polls. These approaches can make voter eligibility, duplicate-vote prevention, vote counting, and result communication difficult to manage consistently.

VoteSphere provides a centralised web application where administrators manage candidates and voters, authenticated voters cast a ballot, and results are calculated automatically. The backend enforces access rules and validates voting requests rather than relying only on frontend controls.

## Planned core features

- Voter registration and login using JWT authentication.
- Role-based access for administrators and voters.
- Admin-managed candidate and election information.
- Authenticated vote submission with server-side duplicate-vote protection.
- Results dashboard with automatically calculated totals.
- Input validation and consistent API error responses.
- Responsive React interface.

## Technology stack

- **Frontend:** React, Vite, React Router, Axios, Tailwind CSS.
- **Backend:** Node.js, Express.
- **Database:** MongoDB with Mongoose.
- **Authentication:** JSON Web Tokens and bcrypt password hashing.
- **Testing:** To be documented as automated tests are added.

## Architecture

```text
React + Vite client
        |
      Axios
        |
Express REST API
   |         |
 JWT/Auth   Validation and role checks
        |
     Mongoose
        |
     MongoDB
```

The API is the trust boundary: the client must never be trusted to decide whether a voter is eligible or has already voted.

## Local setup

### Prerequisites

- Node.js 20 or later
- npm
- MongoDB local instance or MongoDB Atlas database

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm start
```

Configure the following variables in `backend/.env`:

| Variable | Description |
|---|---|
| `PORT` | API port (default: 3000) |
| `MONGODB_URL` | MongoDB connection string |
| `JWT_SECRET` | Long, random secret used to sign JWTs |
| `CLIENT_ORIGIN` | Allowed frontend origin |

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_URL` in `frontend/.env` to the backend API URL, for example `http://localhost:3000`.

## API overview

The API routes are being reviewed and hardened. The final endpoint list, request examples, response formats, and status codes will be documented after implementation and tests are complete.

## Security and correctness notes

- Duplicate-vote prevention must be enforced by the database/backend, not just by hiding the vote button.
- Privileged admin access must not be granted solely by trusting a client-submitted role.
- Never return password hashes, identity numbers, or other unnecessary personal data in API responses.
- Keep real secrets in environment variables; do not commit `.env` files.
- Use MongoDB transactions where supported for multi-document vote operations, and enforce a unique voter/election constraint.
- This project is not an independently audited, certified, or government-grade voting system.

## Testing

Automated tests and manual test cases will be added and listed here. Do not treat a successful frontend build as proof that authentication or voting correctness has been tested.

## Code0 / AI assistance log

For the assessment, record 3–5 genuine activities performed with the Code0 VS Code extension. For each activity include:
1. The task or question given to Code0.
2. The suggestion or code it produced.
3. What you independently checked or changed.
4. The result, including any tests or debugging evidence.

Only record activities actually performed. Do not claim AI-generated code was independently verified unless you ran the relevant checks.

## Limitations

- Intended for demonstrations and small organisational elections.
- No formal identity verification, independent security audit, cryptographic end-to-end verifiability, or election certification is claimed.
- Production use requires threat modelling, privacy/legal review, security testing, operational monitoring, and an independent audit.

## License

To be selected by the project owner.
