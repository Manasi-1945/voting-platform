import "./Home.css";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

function Home() {

  const navigate = useNavigate();
  const [loggedUser, setLoggedUser] = useState(null);

  useEffect(() => {
  const user = localStorage.getItem("loggedUser");

  if (user) {
    try {
      const parsed = JSON.parse(user);
      setLoggedUser(parsed);
    } catch (err) {
      console.log("Invalid localStorage data, clearing...");
      localStorage.removeItem("loggedUser");
    }
  }
}, []);

  // 🔥 SINGLE ENTRY POINT
  const handleStart = () => {
    navigate("/admin-dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("loggedUser");
    setLoggedUser(null);
    navigate("/");
  };

  return (
    <div className="home-container">

      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-logo">
          National Election Portal
        </div>

        <div className="nav-links">
          {!loggedUser ? (
            <>
              <Link to="/admin-login">Admin Login</Link>
            </>
          ) : (
            <>
              <button onClick={handleLogout}>Logout</button>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <h1>Secure Online Voting System</h1>
        <p>
          Conduct fair, transparent, and time-controlled elections 
          with complete privacy and security.
        </p>

        <button className="primary-btn" onClick={handleStart}>
          {loggedUser ? "Go to Dashboard" : "Get Started"}
        </button>

      </section>

      {/* Features */}
      <section className="features">

        <div className="feature-card">
          <h3>Secure Authentication</h3>
          <p>Strong identity verification ensures authorized participation only.</p>
        </div>

        <div className="feature-card">
          <h3>Anonymous Voting</h3>
          <p>Votes are stored securely without linking to voter identity.</p>
        </div>

        <div className="feature-card">
          <h3>Time-Controlled Election</h3>
          <p>Voting opens and closes strictly within the defined time window.</p>
        </div>

      </section>

      {/* Footer */}
      <footer className="footer">
        © 2026 Government Mock Election Portal. All rights reserved.
      </footer>

    </div>
  );
}

export default Home;