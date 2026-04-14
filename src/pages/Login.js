import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";
import { loginAPI } from "../api";

function Login() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
  e.preventDefault();
  setError("");
  setLoading(true);

  if (!email || !password) {
    setError("Please enter email and password");
    setLoading(false);
    return;
  }

  try {
    console.log("Attempting login for:", email);

    const data = await loginAPI({   // ✅ DEFINE data HERE
      user_id: email,
      password: password
    });

    console.log("Login response:", data);

    if (!data.success) {
      setError("❌ " + data.message);
      setLoading(false);
      return;
    }

    localStorage.setItem("loggedUser", email);
    localStorage.setItem("userLoggedIn", "true");

    navigate("/user-vote-auth");

  } catch (err) {
    console.error("Login error:", err);
    setError("Login failed - check console for details");
    setLoading(false);
  }
};

  return (
    <>
      <div className="navbar">
        <div className="nav-logo">Voting System</div>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/register">Register</Link>
        </div>
      </div>

      <div className="login-container">
        <div className="login-box">

          <h2>User Login</h2>

          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleLogin}>

            <label>Email</label>
            <input
              type="email"
              placeholder="Enter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button className="login-btn" type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>

          </form>

          <div className="register-redirect">
            Don't have an account? <Link to="/register">Register</Link>
          </div>

        </div>
      </div>
    </>
  );
}

export default Login;