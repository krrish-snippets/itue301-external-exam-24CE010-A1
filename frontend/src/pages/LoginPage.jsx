import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../utils/api";
import "./LoginPage.css";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState("login"); // "login" | "register"
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "register") {
        // POST /api/v1/auth/register — saves user to MongoDB
        await apiFetch("/api/v1/auth/register", null, {
          method: "POST",
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            password: form.password,
            phone: form.phone,
          }),
        });
        // After successful registration, switch to login
        setMode("login");
        setForm({ name: "", email: form.email, password: "", phone: "" });
        setError("");
        setLoading(false);
        return;
      }

      // POST /api/v1/auth/login
      const data = await apiFetch("/api/v1/auth/login", null, {
        method: "POST",
        body: JSON.stringify({ email: form.email, password: form.password }),
      });

      login(data.user, data.token, data.user.role);
      navigate(data.user.role === "doctor" ? "/doctor" : "/book");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>🏥 MediSlot</h1>
        <p className="login-subtitle">Clinic Appointment Booking</p>

        <div className="login-tabs">
          <button
            className={`tab-btn ${mode === "login" ? "active" : ""}`}
            onClick={() => { setMode("login"); setError(""); }}
            type="button"
          >
            Login
          </button>
          <button
            className={`tab-btn ${mode === "register" ? "active" : ""}`}
            onClick={() => { setMode("register"); setError(""); }}
            type="button"
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {mode === "register" && (
            <>
              <label>Full Name</label>
              <input
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter full name"
                required
              />
              <label>Phone</label>
              <input
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="10-digit phone number"
                required
              />
            </>
          )}

          <label>Email</label>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter email"
            autoComplete="email"
            required
          />

          <label>Password</label>
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Enter password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            required
          />

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="login-btn" disabled={loading}>
            {loading
              ? mode === "register" ? "Registering…" : "Logging in…"
              : mode === "register" ? "Create Account" : "Login"}
          </button>
        </form>

        {mode === "register" && (
          <p className="login-note">
            Accounts are registered as <strong>patient</strong> by default.
          </p>
        )}
      </div>
    </div>
  );
}
