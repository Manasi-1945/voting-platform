import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./AdminAuth.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    const storedAdmin = JSON.parse(localStorage.getItem("adminAccount"));

    if (!storedAdmin) {
      alert("❌ No admin registered. Please register first.");
      return;
    }

    if (
      email !== storedAdmin.email ||
      password !== storedAdmin.password
    ) {
      alert("❌ Invalid email or password.");
      return;
    }

    // Set admin session
    localStorage.setItem("adminLoggedIn", "true");

    alert("✅ Login successful.");
    navigate("/admin-dashboard");
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>Admin Login</h2>

        <form onSubmit={handleLogin}>
          <label>Email *</label>
          <input
            type="email"
            placeholder="Enter admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>Password *</label>
          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button className="auth-btn">Login</button>
        </form>

        <p className="redirect-text">
          Not registered? <Link to="/admin-register">Register here</Link>
        </p>
      </div>
    </div>
  );
}

export default AdminLogin;
