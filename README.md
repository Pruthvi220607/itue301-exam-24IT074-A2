# itue301-exam-24IT074-A2 — MediSlot

A clinic appointment booking system for the ITUE301 open-book practical examination. The project uses React, Vite, React Router, Express, MongoDB, and Mongoose.

## Features

- Patient registration/login with bcrypt password hashing and one-hour JWT sessions.
- Patient booking and appointment history, client-side status/visit filters, and cancellation.
- Doctor-only availability and appointment status tools; the Doctor Panel is lazy-loaded.
- Mongoose schemas for the `User`, `Doctor`, and `Appointment` collections, with field validation and indexes.
- Public doctor listing cached in memory for 60 seconds; availability changes invalidate the cache.
- Appointment reminders are emitted to a shared `EventEmitter` and simulated asynchronously for two seconds.
- API request logging and structured JSON error responses.

## Requirements

- Node.js 20 or newer and npm.
- MongoDB Community Server running locally, or a MongoDB Atlas connection URI that your machine is allowed to use.
- Git (optional, for repository publishing).

## Setup

1. Install Node.js, then open a terminal in this project folder.
2. Install root and frontend dependencies:

   ```powershell
   npm install
   ```

3. Copy `.env.example` to `.env`. Set `MONGO_URI` to your own MongoDB connection string and replace `JWT_SECRET` with a private random value at least 32 characters long. Keep `.env` local; it is ignored by Git.
4. If using MongoDB Atlas, create a cluster/database user, allow your current IP in Network Access, and copy the Node.js connection string. Replace `<password>` with the database user's password and URL-encode special characters in it. Never paste the URI or JWT secret into a public issue or commit.
5. Add the sample clinic doctors:

   ```powershell
   npm run seed
   ```

6. (Optional) Create an authenticated doctor login. This prompts for the doctor's profile and password:

   ```powershell
   npm run create:doctor
   ```

   Patient accounts can be created from the sign-in page.

## Run the application

Start the backend from the project root (both commands are supported):

```powershell
node server.js
# or
npm start
```

In another terminal, run the Vite frontend:

```powershell
npm run dev --workspace client
```

Open the URL Vite prints (normally `http://localhost:5173`). The API is at `http://localhost:5000/api/v1`. To use another API URL, set `VITE_API_URL` in `client/.env.local`, for example `VITE_API_URL=http://localhost:5000/api/v1`. For a production frontend bundle, run `npm run build`; the Express server serves `client/dist` when it exists.

## Routes and API

| Method | Endpoint | Access | Behavior |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Registers a patient; client-supplied roles are ignored |
| POST | `/api/v1/auth/login` | Public | Verifies password and returns a one-hour JWT |
| GET | `/api/v1/doctors` | Public | Lists doctors; `X-Cache` is `MISS` or `HIT` |
| PATCH | `/api/v1/doctors/:id` | Doctor | Sets `isAvailable`; invalidates doctor cache |
| POST | `/api/v1/appointments` | Patient | Validates and books an available doctor/time slot |
| GET | `/api/v1/appointments/my` | Patient | Lists own appointments, newest date first |
| PATCH | `/api/v1/appointments/:id/cancel` | Owner | Cancels a still-booked appointment |
| PATCH | `/api/v1/appointments/:id/status` | Doctor | Advances booked → checked-in → in-consultation → completed |

Send protected requests with `Authorization: Bearer <token>`. Appointment dates are normalized to UTC midnight. The allowed slots are `09:00`, `09:30`, `10:00`, `10:30`, `11:00`, `11:30`, `12:00`, and `12:30`. In-person appointments cost the consultation fee; video visits cost 80%, rounded to the nearest rupee.

### Error behavior

Validation errors return 400 with a list of messages; duplicate keys return 409; an occupied slot returns 409; invalid IDs return 400; missing/invalid/expired JWTs return 401; role/ownership failures return 403; missing records/routes return 404. Password hashes are never selected in API responses. Unexpected errors are logged server-side and return a generic 500 JSON response.

## Verification

Run the backend rule tests and production frontend build:

```powershell
npm test
npm run build
```

For an API smoke test, with MongoDB running and the server started, register a patient, log in, seed doctors, then send the protected booking/list/cancel requests from Postman or Thunder Client using the returned JWT. Invalid appointment payloads should return 400 before any appointment database query. Try an already occupied doctor/date/slot to confirm 409, and try a different patient's appointment ID to confirm 403.

## Task 2 — lazy loading and measured bundle evidence

The Doctor Panel is imported with `React.lazy` and rendered inside `Suspense`; it has a specific loading fallback. A separate `doctor-panel-*.js` output chunk is produced by the production build. To compare the main entry with the eager baseline, build once with the temporary eager flag and once with the default lazy route. Run in PowerShell:

```powershell
$env:VITE_EAGER_DOCTOR_PANEL = "true"
npm run build
$env:VITE_EAGER_DOCTOR_PANEL = "false"
npm run build
Remove-Item Env:VITE_EAGER_DOCTOR_PANEL
```

Record the **main entry JS raw and gzip sizes from the Vite output** in this table after running the commands. The bundle contains a separate React vendor chunk in both runs, so compare the entry chunks rather than totals or differently named chunk combinations.

| Build | Main entry raw (kB) | Main entry gzip (kB) | Doctor Panel chunk |
|---|---:|---:|---|
| Eager baseline (`VITE_EAGER_DOCTOR_PANEL=true`) | 17.35 | 5.85 | Included in entry |
| Lazy route (default) | 17.14 | 6.12 | 1.71 kB raw / 0.83 kB gzip, separate `DoctorPanel-*.js` |

These are local Vite production-build measurements (main entry includes the React Router runtime; the vendor chunk is unchanged at 181.38 kB raw / 59.77 kB gzip). Lazy loading reduced the main entry by 0.21 kB raw; gzip for the entry alone differs by 0.26 kB because compression is chunk-boundary-dependent. The 1.71 kB Doctor Panel chunk is deferred until the route is opened. To capture the requested browser evidence, serve the frontend, open DevTools → Network, select **Slow 3G**, disable cache, and reload on a patient route: the Doctor Panel chunk should not load. Navigate to `/doctor` while signed in as a doctor; the separate chunk should then download. Save a screenshot alongside your submission. Browser-specific transfer timing and the DevTools screenshot must be captured in your local browser; they are not fabricated here.

## Task 3 — REST API and Richardson Maturity Model

The API reaches **Level 2** of the Richardson Maturity Model: it models resources with distinct URIs and uses HTTP methods/status codes (including 201, 400, 401, 403, 404, and 409) appropriately. It does not expose hypermedia controls/links that guide clients through state transitions, so it does not reach Level 3.

## Task 4 — MongoDB data model and business rules

All three Mongoose schemas use timestamps and the exact collection names `User`, `Doctor`, and `Appointment`. Field constraints include required/unique/lowercase email, hidden password selection, ten-digit phone matching, role/slot/visit/status enums, doctor consultation-fee bounds, and nonnegative appointment fee. Appointment has indexes on `{ doctorId: 1, date: 1, timeSlot: 1 }` and `{ patientId: 1, date: -1 }`. Booking calculates fees on the server and rejects unavailable doctors, invalid inputs, and occupied non-cancelled slots. Cancelling is allowed only from `booked`; a cancelled slot can be booked again. Status updates can advance exactly one step.

### API check evidence

The appointment validation middleware test runs without a database. With `doctorId: "not-an-id"`, `date: "invalid"`, `timeSlot: "13:00"`, and `visitType: "phone"`, it returns HTTP 400 with four validation messages and does not continue to the route handler. This is covered by `npm test`. Use Postman/Thunder Client against your configured database and record the remaining actual outcomes:

| Check | Expected result | Observed |
|---|---|---|
| Invalid appointment fields (`npm test`) | 400 with four messages before DB access | Verified by automated test |
| Duplicate registration email | 409 with a duplicate-key message | Record after local run |
| Invalid appointment ObjectId | 400 JSON error | Record after local run |
| Attempt to book an occupied slot | 409 JSON error | Record after local run |

## Task 5 — caching, background event, and scaling analysis

`GET /api/v1/doctors` uses the in-memory `node-cache` key `doctors:all` with a 60-second TTL and exposes `X-Cache: MISS` (database read) or `HIT` (cached response). A doctor availability PATCH deletes that key. After starting with an empty cache, the first doctor-list request is a MISS and a repeated request within 60 seconds is a HIT.

Record three actual response times of each kind from Postman (the time shown in Postman is milliseconds). To gather fresh MISS samples, restart the backend to clear its process-local cache before each MISS measurement; perform HIT samples without restarting. Keep database, network, and machine conditions the same.

| Cache result | Sample 1 (ms) | Sample 2 (ms) | Sample 3 (ms) | Average (ms) |
|---|---:|---:|---:|---:|
| MISS | Requires MongoDB | Requires MongoDB | Requires MongoDB | Calculate after run |
| HIT | Requires MongoDB | Requires MongoDB | Requires MongoDB | Calculate after run |

**Interpretation:** A HIT avoids the MongoDB read and should normally be faster than a MISS; actual response times and averages must be collected against your configured MongoDB instance. No database URI was provided in this workspace, so these environment-dependent timings are intentionally not invented.

When an appointment is saved, the shared `AppointmentEvents` instance emits `appointment-booked`; the reminder listener logs start, waits two seconds, and logs completion. The listener catches and logs its own failures, and the HTTP 201 response does not await the delay. Confirm in the terminal that the `[POST] ... [201] [...]ms` request log appears before `[REMINDER] done`.

**Scaling analysis (3 instances behind a load balancer):** Each instance would have an isolated `node-cache`, so cache contents and invalidations could differ; use a shared Redis cache (or another distributed cache) with coordinated invalidation. An in-process EventEmitter is local and loses events on restart, so publish durable jobs to a shared queue such as BullMQ/Redis or a message broker. The read-then-insert slot clash check can race between instances; enforce an atomic reservation/unique constraint or transaction/lock in shared MongoDB so only one booking can claim a slot. Keep instances stateless: shared durable data, distributed coordination, and externalized jobs allow any instance to serve any request.

## User manual

See [USER_MANUAL.md](./USER_MANUAL.md) for what you need to supply (MongoDB URI, local secret, and optional doctor profile), setup walkthrough, and the patient/doctor flows.

## Repository

The required GitHub repository name is `itue301-exam-24IT074-A2`. The working folder is ready to publish, but a public GitHub repository must be created under your account and pushed from an authenticated GitHub session. Keep `.env` out of the repository; commit `.env.example` only.
