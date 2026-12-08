# MediSlot User Manual

## What you need to provide

You do **not** need to send secrets to the project author or add them to source code. Put these values in a local `.env` file in the project root:

| Value | What to provide | Where to get it |
|---|---|---|
| `MONGO_URI` | A MongoDB connection URI and database name | Local MongoDB: `mongodb://127.0.0.1:27017/medislot`. Atlas: MongoDB Atlas → Connect → Drivers → copy the Node.js URI and replace its username/password/database placeholders. |
| `JWT_SECRET` | A private random string of 32+ characters | Generate locally, e.g. PowerShell: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `PORT` | Optional local backend port; use `5000` unless it is occupied | Choose a free port; if changed, set the frontend `VITE_API_URL` to match. |

If using Atlas, also create a database user and allow your current IP address under Network Access. URL-encode any special characters in the database password before using it in the URI. Do not send the URI, database password, or JWT secret in chat, screenshots, commits, or a public issue.

## First-time setup

1. Install Node.js 20+ and MongoDB Community Server, or prepare the Atlas information above.
2. Copy `.env.example` to `.env`; fill in your local values.
3. In a terminal at the project root, run `npm install`.
4. Start MongoDB if using a local installation.
5. Add three sample doctors by running `npm run seed`.
6. Run `npm run create:doctor` if you need to sign in as a doctor and change availability. The script asks for name, email, phone, specialty, fee, and password and stores the password as a bcrypt hash.
7. Start the backend with `node server.js` or `npm start`.
8. In a second terminal run `npm run dev --workspace client`. Open the Vite URL printed in that terminal (usually `http://localhost:5173`).

To use a non-default API address, create `client/.env.local` with `VITE_API_URL=http://localhost:5000/api/v1` (replace the port if necessary), then restart Vite.

## Patient guide

1. On the sign-in screen choose **Create a patient account**. Provide your name, email, ten-digit phone number, and a password of at least eight characters.
2. Sign in with the email/password. A successful sign-in lasts one hour; an expired token returns you to sign-in.
3. Choose **Book appointment**, select an available doctor, future date, one of the displayed half-hour slots, and in-person or video.
4. Confirm the live payable fee. In-person is the listed consultation fee; video is 80% of that fee, rounded to the nearest rupee. The server independently checks the fee and slot availability.
5. Save the appointment number shown after success.
6. Open **My appointments** to see server-fetched bookings. Filter by status and visit type. A still-booked appointment can be cancelled; a cancelled slot may be booked by another patient.

## Doctor guide

1. A doctor account must be created using `npm run create:doctor`; public patient registration does not grant doctor privileges.
2. Sign in with those doctor credentials. The Doctor Panel loads separately when its route is opened.
3. Use the availability toggle to allow or stop new patient bookings. Availability changes invalidate the current server's cached doctor list.
4. The doctor-only API endpoint advances appointments in order: booked → checked-in → in-consultation → completed. The panel currently focuses on availability.

## Troubleshooting

- **Backend says `MONGO_URI is required`:** create root `.env` from `.env.example` and fill in the URI.
- **MongoDB connection refused:** start the local MongoDB service or correct the Atlas URI/IP allowlist/database credentials.
- **`JWT_SECRET` startup error:** configure at least 32 characters in root `.env`.
- **No doctors to book:** run `npm run seed`; one seeded doctor is intentionally unavailable for testing.
- **Port already in use:** change `PORT` in root `.env` and set `VITE_API_URL` in `client/.env.local` to the same port, then restart both processes.
- **Patient got a 401:** sign in again; JWT tokens expire after one hour.
- **Doctor panel denies access:** sign in with a doctor account created by the CLI, not a patient account.

## Publishing the required public GitHub repository

Sign in to GitHub in GitHub Desktop or another authenticated Git client. Create a **public** repository named exactly `itue301-exam-24IT074-A2` under your own GitHub account, then publish this project folder to it. Before the first push, verify `.env` is ignored and only `.env.example` is tracked. Do not send a GitHub access token or MongoDB credential in chat. This source folder does not contain a GitHub account authorization, so remote repository creation/publishing must be completed from your authenticated GitHub session.

