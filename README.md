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
