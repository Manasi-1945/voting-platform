import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./AdminAuth.css";
import { adminRegisterAPI } from "../api";

function AdminRegister() {

  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!name || !email || !password) {
      alert("❌ All fields are required.");
      return;
    }

    try {

      const res = await adminRegisterAPI({
        name,
        email,
        password
      });

      const data = await res.json();

      if (!data.success) {
        alert("❌ Admin already registered");
        return;
      }

      alert("✅ Admin registered successfully");
      navigate("/admin-login");

    } catch (err) {
      alert("Registration failed");
      console.error(err);
    }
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