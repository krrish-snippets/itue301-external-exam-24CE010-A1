import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./LoginPage.css";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "", role: "patient" });
  const [error, setError] = useState("");

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError("");

    // Placeholder: replace with real JWT API call in Task 2
    if (!form.username || !form.password) {
      setError("Please enter username and password.");
      return;
    }

    // Temporary stub — backend integration in Task 2
    login(form.username, "stub-token", form.role);
    navigate(form.role === "doctor" ? "/doctor" : "/book");
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>🏥 MediSlot</h1>
        <p className="login-subtitle">Clinic Appointment Booking</p>
        <form onSubmit={handleSubmit} className="login-form">
          <label>Username</label>
          <input
            name="username"
            type="text"
            value={form.username}
            onChange={handleChange}
            placeholder="Enter username"
            autoComplete="username"
          />

          <label>Password</label>
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Enter password"
            autoComplete="current-password"
          />

          <label>Role</label>
          <select name="role" value={form.role} onChange={handleChange}>
            <option value="patient">Patient</option>
            <option value="doctor">Doctor</option>
          </select>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="login-btn">Login</button>
        </form>
      </div>
    </div>
  );
}
