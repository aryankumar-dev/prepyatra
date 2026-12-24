# Demo accounts

Two demo accounts for testing PrepYatra, created by `server/scripts/seedDemo.js`.

| Role    | Email                         | Course     |
| ------- | ----------------------------- | ---------- |
| Student | `demo.student@prepyatra.test` | MERN Stack |
| Tutor   | `demo.tutor@prepyatra.test`   | —          |

Passwords are **not** stored in this repository because it is public. They are whatever you pass to the
script when you run it. Keep them in a password manager.

## Create or reset the accounts

From the `server` folder, with `MONGO_URI` set to the database you want to seed (for production, the
`MONGO_URI` from Render → Environment):

```bash
cd server
npm install
MONGO_URI="<your MongoDB connection string>" node scripts/seedDemo.js "<studentPassword>" "<tutorPassword>"
```

The course "MERN Stack" must exist. If it doesn't, run `node scripts/seedCourses.js` first.

Running the script again resets both accounts and their demo data to the starting state below, and sets
the passwords to the ones you pass.

## What the demo data contains

**Student (MERN Stack)**

- 7 prep logs spread over the last 9 days (React hooks, Express REST API, MongoDB aggregation, JWT auth,
  DSA, Node.js event loop, mock interview prep). The streak and the time invested show on the dashboard.
- 5 recruiter contacts, one for each status: screening, in progress, interviewing, offer letter and rejected.
- 3 tutor requests:
  - **Accepted:** Redux Toolkit help, ₹1500, with the demo tutor.
  - **Offer received:** mock interview practice, ₹800, from the demo tutor. The student can accept or reject it.
  - **Open:** DSA basics, waiting for a tutor.
- Course resources for MERN Stack appear automatically.

**Tutor**

- 1 accepted course (the ₹1500 Redux Toolkit job).
- The open DSA request appears under "Open Tuition Requests", so the tutor can make an offer.
