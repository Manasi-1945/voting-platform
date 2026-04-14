import "./Home.css";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

function Home() {

  const navigate = useNavigate();
  const [loggedUser, setLoggedUser] = useState(null);

  useEffect(() => {
    setLoggedUser(localStorage.getItem("loggedUser"));
  }, []);

  const handleStart = () => {

    const user = localStorage.getItem("loggedUser");

    if (user) {
      navigate("/user-home");  // ✅ already logged in
    } else {
      navigate("/login");      // 🔐 go to login
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("loggedUser");
    localStorage.removeItem("userLoggedIn");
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
          <Link to="/login">Login</Link>
          <Link to="/admin-login">Admin</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <h1>Secure Online Voting System</h1>
        <p>
          Conduct fair, transparent, and time-controlled elections 
          with complete privacy and security.
        </p>

        {loggedUser ? (
          <>
            
            <div className="button-group">
              <button className="primary-btn" onClick={handleStart}>
                Go to Dashboard
              </button>
              
            </div>
          </>
        ) : (
          <button className="primary-btn" onClick={handleStart}>
            Get Started
          </button>
        )}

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