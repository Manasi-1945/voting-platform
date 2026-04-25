import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./AdminAuth.css";
import { adminLoginAPI } from "../api";

function AdminLogin() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert("❌ Please fill all fields");
      return;
    }

    try {
      const data = await adminLoginAPI({
        email,
        password
      });

      if (!data.success) {
        alert("❌ " + data.message);
        return;
      }

      // ✅ STORE CORRECTLY (IMPORTANT)
      localStorage.setItem("loggedUser", JSON.stringify({
        user_id: email,
        role: "admin"
      }));

      alert("✅ Login successful");
      navigate("/admin-dashboard");

    } catch (err) {
      alert("Login failed");
      console.error(err);
    }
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