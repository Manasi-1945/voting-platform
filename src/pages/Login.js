import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";
import { loginAPI } from "../api";

function Login() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
  e.preventDefault();

  if (!email || !password) {
    alert("Please enter email and password");
    return;
  }

  try {

    const data = await loginAPI({   // ✅ DEFINE data HERE
      user_id: email,
      password: password
    });

    if (!data.success) {
      alert("❌ " + data.message);
      return;
    }

    localStorage.setItem("loggedUser", email);
    localStorage.setItem("userLoggedIn", "true");

    navigate("/user-vote-auth");

  } catch (err) {
    alert("Login failed");
    console.error(err);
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

            <button className="login-btn" type="submit">
              Login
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