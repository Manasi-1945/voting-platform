import "./Home.css";
import { Link } from "react-router-dom";

function Home() {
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
        <Link to="/login" className="primary-btn">Get Started</Link>
        {/* <button className="primary-btn">Get Started</button> */}
      </section>

      {/* Features Section */}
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
