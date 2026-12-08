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
