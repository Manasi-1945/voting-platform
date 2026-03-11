import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./AdminAuth.css";

function AdminRegister() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = (e) => {
    e.preventDefault();

    // Check if admin already exists
    const existingAdmin = localStorage.getItem("adminAccount");
    if (existingAdmin) {
      alert("❌ Admin already registered. Only one admin is allowed.");
      return;
    }

    if (!name || !email || !password) {
      alert("❌ All fields are required.");
      return;
    }

    const adminData = {
      name,
      email,
      password
    };

    localStorage.setItem("adminAccount", JSON.stringify(adminData));

    alert("✅ Admin registered successfully.");
    navigate("/admin-login");
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>Admin Registration</h2>

        <form onSubmit={handleRegister}>
          <label>Full Name *</label>
          <input
            type="text"
            placeholder="Enter full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <label>Email *</label>
          <input
            type="email"
            placeholder="Enter email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>Password *</label>
          <input
            type="password"
            placeholder="Create password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button className="auth-btn">Register</button>
        </form>

        <p className="redirect-text">
          Already registered? <Link to="/admin-login">Login here</Link>
        </p>
      </div>
    </div>
  );
}

export default AdminRegister;
