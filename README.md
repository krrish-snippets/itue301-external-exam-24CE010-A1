# MediSlot – Clinic Appointment Booking System

## Task 1 – React Component Architecture, Routing and State

### Tech Stack
- React 18 + Vite
- React Router DOM v6
- JavaScript (no TypeScript)

---

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The app runs at **http://localhost:5173** by default.

### Production Build

```bash
cd frontend
npm run build
```

---

### Folder Structure

```
frontend/src/
├── context/
│   └── AuthContext.jsx       # Auth state (user, token, role) + login/logout
├── components/
│   ├── NavBar.jsx             # Navigation with React Router Links
│   ├── NavBar.css
│   ├── ProtectedRoute.jsx     # Guards token + role
│   ├── AppointmentCard.jsx    # Reusable appointment display card
│   └── AppointmentCard.css
└── pages/
    ├── LoginPage.jsx          # Login form (JWT-ready)
    ├── LoginPage.css
    ├── BookAppointmentPage.jsx # Booking form with live fee calculation
    ├── BookAppointmentPage.css
    ├── MyAppointmentsPage.jsx  # Appointment list with empty state
    ├── MyAppointmentsPage.css
    ├── DoctorPanel.jsx         # Lazy-loaded doctor dashboard placeholder
    └── DoctorPanel.css
```

---

### Routes

| Path               | Component            | Protection          |
|--------------------|----------------------|---------------------|
| `/`                | LoginPage            | Public              |
| `/book`            | BookAppointmentPage  | Requires token      |
| `/my-appointments` | MyAppointmentsPage   | Requires token      |
| `/doctor`          | DoctorPanel          | Requires role=doctor|

---

### Key Features (Task 1)

- **AuthContext** – holds `{ user, token, role }` with `login()` / `logout()`, ready for JWT backend (Task 2).
- **ProtectedRoute** – redirects unauthenticated users to `/`; restricts `/doctor` to `role === "doctor"`.
- **AppointmentCard** – presentational component with status colour-pill, VIDEO tag for video visits, Cancel button only when `status === "booked"`.
- **Live fee calculation** – derived during render: in-person = 100%, video = 80% (rounded). Not stored in state.
- **DoctorPanel** – loaded via `React.lazy` + `Suspense` with fallback `"Loading doctor tools…"`.
- **NavBar** – uses `<Link>` (no full-page reloads), shows links based on auth state and role.

---

### Notes

- Sample doctor data in `BookAppointmentPage.jsx` is clearly isolated and will be replaced by API calls in Task 2.
- No backend, no MongoDB, no JWT API calls in this task.

---

---

## Task 2 – API Consumption, Lazy Loading and Measured Performance

### Environment Configuration

Create `frontend/.env` (not committed):

```
VITE_API_URL=http://localhost:5000
```

See `frontend/.env.example` for the required variable name.

---

### API Integration

All API calls go through `src/utils/api.js` — a reusable fetch utility that:
- Reads `VITE_API_URL` from the Vite environment.
- Attaches `Authorization: Bearer <token>` on every authenticated request.
- Throws a typed error with `.status = 401` on Unauthorized responses so callers can call `logout()` and redirect.

| Endpoint | Method | Used in |
|---|---|---|
| `GET /api/v1/doctors` | GET | BookAppointmentPage |
| `POST /api/v1/appointments` | POST | BookAppointmentPage |
| `GET /api/v1/appointments/my` | GET | MyAppointmentsPage |
| `PATCH /api/v1/appointments/:id/cancel` | PATCH | MyAppointmentsPage |

---

### MyAppointmentsPage

- Fetches appointments inside `useEffect` on mount.
- Maintains `appointments`, `loading`, and `error` states.
- Shows `"Unable to load your appointments. Please try again."` on failure.
- On 401 response: calls `logout()` and redirects to `/`.
- Cancel calls `PATCH /api/v1/appointments/:id/cancel` and updates only the affected appointment in state (no refetch).
- Two client-side dropdown filters (Status, Visit Type) work together on the fetched array without triggering additional API calls.

### BookAppointmentPage

- Fetches doctors from `GET /api/v1/doctors` on mount; shows loading/error states.
- Live payable fee is derived during render (not stored in state): video = 80%, in-person = 100%.
- On successful booking, displays the `appointmentNo` returned by the server.
- On slot-taken or other errors, displays the server's error message.

### ProtectedRoute

- Unauthenticated users → redirect to `/`.
- Authenticated users without `doctor` role accessing `/doctor` → redirect to `/my-appointments`.

---

### Lazy Loading – DoctorPanel

`DoctorPanel` is loaded via `React.lazy()` and `Suspense` in `App.jsx`:

```jsx
const DoctorPanel = lazy(() => import("./pages/DoctorPanel"));
// ...
<Suspense fallback={<p>Loading doctor tools…</p>}>
  <DoctorPanel />
</Suspense>
```

The production build emits `DoctorPanel` as a **separate JS chunk**, confirmed by `npm run build` output:

```
dist/assets/DoctorPanel-BSPzGzTe.js    0.43 kB │ gzip: 0.29 kB
dist/assets/index-CW4cTR8o.js        269.58 kB │ gzip: 85.54 kB
```

---

### Bundle Size Comparison Table

| Build | Main bundle (index.js) | DoctorPanel chunk |
|---|---|---|
| Before lazy loading (Task 1 baseline) | N/A — Task 1 already implemented lazy loading from the first commit. No genuine pre-lazy build exists in Git history. | N/A |
| After lazy loading (Task 2 build) | 269.58 kB (85.54 kB gzip) | 0.43 kB (0.29 kB gzip) — separate chunk ✅ |

**Note on baseline:** Task 1 introduced `React.lazy` in the same commit (`9348f0c`). There is no genuine pre-lazy-loading build in Git history. Fabricating a baseline would be dishonest. The separate `DoctorPanel` chunk in the Task 2 build is real and verifiable by running `npm run build`.

---

### How to Collect the Remaining Network Evidence Manually

1. Run `npm run build && npm run preview` inside `frontend/`.
2. Open **http://localhost:4173** in Chrome.
3. Open DevTools → **Network** tab → set throttling to **Slow 3G**.
4. Log in as a doctor (role = `doctor`).
5. Navigate to `/doctor`.
6. In the Network tab, filter by **JS** — you will see `DoctorPanel-<hash>.js` downloading only at this point, not on initial page load.
7. Screenshot that request as evidence.

---

### Files Added / Modified in Task 2

| File | Change |
|---|---|
| `frontend/.env` | New — `VITE_API_URL` config |
| `frontend/.env.example` | New — documents required env variable |
| `frontend/src/utils/api.js` | New — reusable fetch utility |
| `frontend/src/components/AppointmentCard.jsx` | Modified — accepts `_id` prop, passes it to `onCancel` |
| `frontend/src/components/ProtectedRoute.jsx` | Modified — redirects wrong-role users to `/my-appointments` |
| `frontend/src/pages/MyAppointmentsPage.jsx` | Rewritten — API fetch, filters, cancel |
| `frontend/src/pages/MyAppointmentsPage.css` | Modified — filter/loading/error styles |
| `frontend/src/pages/BookAppointmentPage.jsx` | Rewritten — API doctor fetch, POST booking |
| `frontend/src/pages/BookAppointmentPage.css` | Modified — loading/disabled styles |
| `README.md` | Updated — Task 2 docs added |

---

---

## Task 3 – Express REST API, Middleware Pipeline and JWT Authentication

### Backend Setup

```bash
cd backend
npm install
npm start
```

Server runs on **http://localhost:5000** by default.

### Environment Variables

Create `backend/.env` (never committed — see `.env.example`):

```
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/<dbname>?appName=Cluster0
JWT_SECRET=your_jwt_secret_here
```

### MongoDB

- Database: MongoDB Atlas (Mongoose)
- Connection confirmed working: `ac-4kc1hz6-shard-00-02.c0rieey.mongodb.net`
- `serverSelectionTimeoutMS: 8000` set to fail fast if unreachable

---

### REST API Endpoints

Base URL: `/api/v1`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/auth/register` | Public | Register patient (role always forced to `patient`) |
| POST | `/auth/login` | Public | Login, returns JWT (1h expiry) |
| GET | `/doctors` | Public | List all doctors with fees |
| PATCH | `/doctors/:id` | Doctor | Toggle doctor `isAvailable` |
| POST | `/appointments` | Patient | Create appointment |
| GET | `/appointments/my` | Patient | Get own appointments |
| PATCH | `/appointments/:id/cancel` | Owner | Cancel a booked appointment |
| PATCH | `/appointments/:id/status` | Doctor | Update appointment status |

---

### Middleware

| File | Purpose |
|------|---------|
| `requestLogger.js` | Logs `[METHOD] [PATH] [STATUS] [ms]` via `res.on('finish')` |
| `authGuard.js` | Verifies Bearer JWT, attaches `req.user = { id, role }`, returns 401 on failure |
| `authorize.js` | Role-based access factory — returns 403 if role not permitted |
| `validateAppointment.js` | Validates doctorId (ObjectId), date (not past), timeSlot (enum), visitType (enum) before any DB call |

---

### Richardson Maturity Model

This API achieves **RMM Level 2**.

It uses HTTP verbs correctly (GET, POST, PATCH) and resource-based URIs (`/doctors`, `/appointments/:id/cancel`). It does not implement hypermedia controls (HATEOAS), which would be required for Level 3.

---

### Backend Files

```
backend/
├── config/db.js
├── controllers/
│   ├── authController.js
│   ├── doctorController.js
│   └── appointmentController.js
├── middleware/
│   ├── requestLogger.js
│   ├── authGuard.js
│   ├── authorize.js
│   └── validateAppointment.js
├── models/
│   ├── User.js
│   ├── Doctor.js
│   └── Appointment.js
├── routes/
│   ├── authRoutes.js
│   ├── doctorRoutes.js
│   └── appointmentRoutes.js
├── .env.example
├── .gitignore
├── package.json
└── server.js
```

---

### Verification Status (Task 3)

| Check | Status |
|-------|--------|
| Frontend `npm run build` | ✅ Passes — 39 modules, 0 errors |
| MongoDB Atlas connection | ✅ Confirmed — `mongoose.connect()` resolves successfully |
| Server startup on port 5000 | ✅ Code verified — stale process conflict resolved (port was held by previous node.exe PID 8232) |
| Register / Login / JWT endpoints | ⏳ Pending live Postman test — implementation complete |
| Protected route rejection (401/403) | ⏳ Pending live test |
| Appointment CRUD endpoints | ⏳ Pending live test |
| `.env` excluded from Git | ✅ Confirmed via `git ls-files` |
| `node_modules` excluded from Git | ✅ Confirmed via `git ls-files` |

---

---

## Task 4 – MongoDB + Mongoose Schema Design, Validation and Business Rules

### Schema Changes

**User** (`models/User.js`)
- `password` now has `select: false` — never returned in queries unless explicitly requested with `.select('+password')`
- `phone` validated against `/^\d{10}$/` pattern
- `role` enum extended to `["patient", "doctor", "admin"]`

**Doctor** (`models/Doctor.js`)
- `specialty` renamed to `specialization`
- `consultationFee` has `min: 100, max: 5000` validators

**Appointment** (`models/Appointment.js`)
- `date` changed from `String` to `Date` — stored at midnight UTC
- `appointmentNo` changed to `String`, `unique: true`, format `MS<timestamp><3-random-digits>`
- `fee` has `min: 0`
- Two compound indexes:
  - `{ doctorId: 1, date: 1, timeSlot: 1 }` — used for duplicate-slot detection
  - `{ patientId: 1, date: -1 }` — used for patient appointment queries

---

### Appointment Booking Business Rules

`POST /api/v1/appointments`:
1. Returns 400 if doctor not found or `isAvailable === false`
2. Returns 409 if same doctor + date + timeSlot already has a non-cancelled appointment
3. Fee calculated server-side — client-supplied fee ignored:
   - In-person: 100% of `consultationFee`
   - Video: `Math.round(consultationFee * 0.8)`
4. `appointmentNo` generated as `MS` + `Date.now()` + 3 random digits
5. Date normalised to midnight UTC before save and duplicate check

---

### Status Transition Rules

`PATCH /api/v1/appointments/:id/status` — forward-only:

```
booked → checked-in → in-consultation → completed
```

Any backward, skipped, or invalid transition returns HTTP 400 with a message showing the expected next status.

---

### Cancellation

`PATCH /api/v1/appointments/:id/cancel`:
- Only allowed when `status === "booked"` — returns 400 otherwise
- Cancelled slot becomes available for rebooking (duplicate check excludes `cancelled` status)

---

### Database Error Handling (`server.js`)

| Error type | HTTP status | Response |
|---|---|---|
| Mongoose `ValidationError` | 400 | All field messages joined |
| Duplicate key (`code 11000`) | 409 | Field name in message |
| `CastError` (bad ObjectId) | 400 | Path name in message |
| Other | 500 | Generic message, no stack trace |

---

### Seed Data

Run once (idempotent — skips existing records):

```bash
cd backend
npm run seed
```

Doctors seeded into MongoDB Atlas:

| Name | Specialization | Fee | Available |
|---|---|---|---|
| Dr. Aisha Patel | General Physician | ₹500 | ✅ |
| Dr. Rohan Mehta | Cardiologist | ₹800 | ✅ |
| Dr. Sunita Rao | Dermatologist | ₹600 | ❌ |
| Dr. Vikram Nair | Orthopedic | ₹700 | ✅ |

---

### Verification Status (Task 4)

| Check | Status |
|-------|--------|
| User schema — phone regex, select:false, admin role | ✅ Implemented and syntax-verified |
| Doctor schema — specialization, fee min/max | ✅ Implemented and syntax-verified |
| Appointment schema — Date type, unique appointmentNo, compound indexes | ✅ Implemented and syntax-verified |
| Seed script — 4 doctors inserted into MongoDB Atlas | ✅ Confirmed — `node seed.js` ran successfully |
| Doctor availability check (400) | ✅ Implemented |
| Duplicate slot check (409) | ✅ Implemented |
| Server-side fee calculation | ✅ Implemented |
| Forward-only status transitions | ✅ Implemented |
| Cancellation — booked-only guard | ✅ Implemented |
| Structured DB error handling | ✅ Implemented in server.js |
| Live Postman API tests | ⏳ Pending manual test run |

---

---

## Task 5 – Caching, Event-Driven Asynchronous Processing and Scaling Analysis

### In-Memory Caching — node-cache

Package: `node-cache` (TTL: 60 seconds, cache key: `doctors:all`)

**How it works:**
- `GET /api/v1/doctors` — checks cache first
  - Cache miss → queries MongoDB, stores result, returns `X-Cache: MISS`
  - Cache hit → returns cached data, returns `X-Cache: HIT`
- `PATCH /api/v1/doctors/:id` — toggles availability, then calls `cache.del('doctors:all')`
- Next `GET` after invalidation returns `X-Cache: MISS` with updated data

**Files:**
- `backend/config/cache.js` — shared NodeCache instance (TTL 60s)
- `backend/controllers/doctorController.js` — updated with cache logic

---

### Response-Time Measurement Table

| Request | Type | Response Time |
|---------|------|---------------|
| GET /doctors (1st) | MISS | ⏳ Pending manual measurement |
| GET /doctors (2nd) | HIT  | ⏳ Pending manual measurement |
| GET /doctors (3rd) | HIT  | ⏳ Pending manual measurement |
| Average MISS | — | ⏳ Pending |
| Average HIT  | — | ⏳ Pending |

**How to measure manually:**
1. Start backend: `cd backend && node server.js`
2. Open Postman → `GET http://localhost:5000/api/v1/doctors`
3. Check response header `X-Cache` and note the time shown in Postman
4. Send the same request 2 more times — subsequent requests will show `HIT` and be faster
5. Record all 3 MISS and 3 HIT times and fill in the table above

**Interpretation:** HIT responses are faster than MISS responses because they are served directly from in-process memory without a MongoDB round-trip.

---

### Event-Driven Background Processing

**Files:**
- `backend/events/appointmentEvents.js` — custom `AppointmentEvents` class extending `EventEmitter`, exports one shared instance
- `backend/listeners/reminderListener.js` — listens for `appointment-booked`, simulates 2-second SMS delay, logs `[REMINDER] start` and `[REMINDER] done` with timestamps

**Integration:**
- `registerReminderListener()` is called once in `server.js` at startup
- `POST /api/v1/appointments` emits `appointment-booked` **after** `res.status(201).json(...)` — HTTP response is sent immediately without waiting for the reminder
- Listener errors are caught and logged without crashing the server

**Expected terminal output after booking:**
```
[POST] /api/v1/appointments 201 45ms          ← requestLogger (before reminder done)
[REMINDER] start  | 2025-01-01T10:00:00.000Z | Appt: MS17234... | Dr. Aisha Patel | 2025-08-15 09:00
[REMINDER] done   | 2025-01-01T10:00:02.003Z | Appt: MS17234...  ← ~2 seconds later
```

---

### Scaling Analysis

**What happens when MediSlot runs on 3 backend instances behind a load balancer?**

- **node-cache** is in-process memory — each instance has its own separate cache. A PATCH on instance 1 invalidates only instance 1's cache; instances 2 and 3 still serve stale data. Fix: replace with a shared external cache such as Redis.

- **EventEmitter** is also in-process — an event emitted on instance 1 is only heard by instance 1's listener. Instances 2 and 3 never fire the reminder. Fix: use a message broker such as Redis Pub/Sub, RabbitMQ, or AWS SQS so all instances receive events.

- **Appointment slot-clash** — two patients booking the same slot simultaneously on different instances can both pass the duplicate check before either write completes, causing a double booking. Fix: use a MongoDB unique compound index on `{ doctorId, date, timeSlot }` (already in place) so the database rejects the second insert with a duplicate-key error (409), making the check atomic at the DB level regardless of how many instances are running. This is the stateless service design principle — business rules enforced at the shared data layer, not in instance memory.

---

### Task 5 Files Created / Modified

| File | Change |
|---|---|
| `backend/config/cache.js` | New — shared NodeCache instance, TTL 60s |
| `backend/events/appointmentEvents.js` | New — AppointmentEvents extends EventEmitter |
| `backend/listeners/reminderListener.js` | New — appointment-booked listener, 2s simulated SMS |
| `backend/controllers/doctorController.js` | Modified — X-Cache header, cache.get/set/del |
| `backend/controllers/appointmentController.js` | Modified — emits appointment-booked after res.json |
| `backend/server.js` | Modified — registerReminderListener() at startup |
| `backend/package.json` | Modified — node-cache added to dependencies |
| `README.md` | Updated — Task 5 section added |

---

### Verification Status (Task 5)

| Check | Status |
|-------|--------|
| node-cache installed | ✅ |
| X-Cache MISS on first GET /doctors | ✅ Implemented |
| X-Cache HIT on subsequent GET /doctors | ✅ Implemented |
| Cache invalidated on PATCH /doctors/:id | ✅ Implemented |
| AppointmentEvents class created | ✅ |
| reminderListener registered once at startup | ✅ |
| appointment-booked emitted after res.json (non-blocking) | ✅ |
| Listener errors caught without server crash | ✅ |
| All file syntax verified | ✅ `node --check` passed |
| Response-time measurements | ⏳ Pending manual Postman test |
| Live reminder log evidence | ⏳ Pending manual server run |
