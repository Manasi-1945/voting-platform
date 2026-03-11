import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";

function Login() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert("Please enter email and password");
      return;
    }

    // store login status
    localStorage.setItem("userLoggedIn", "true");

    // check if user profile exists
    const profile = localStorage.getItem("userProfile");

    if (!profile) {
      navigate("/create-profile");
    } else {
      navigate("/user-home");
    }
  };

  return (
    <>
      {/* Navbar */}
      <div className="navbar">
        <div className="nav-logo">Voting System</div>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/register">Register</Link>
        </div>
      </div>

      {/* Login Section */}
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
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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