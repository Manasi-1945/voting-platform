import "./Register.css";
import { Link } from "react-router-dom";

function Register() {
  return (
    <>
      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-logo">
          National Election Portal
        </div>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/login">Login</Link>
          <Link to="/admin-login">Admin</Link>
        </div>
      </nav>

      {/* Register Section */}
      <div className="register-container">
        <div className="register-box">
          <h2>Voter Registration</h2>

          <form>
            <label>Full Name</label>
            <input type="text" placeholder="Enter full name" />

            <label>Email Address</label>
            <input type="email" placeholder="Enter email" />

            <label>Password</label>
            <input type="password" placeholder="Enter password" />

            <label>Confirm Password</label>
            <input type="password" placeholder="Confirm password" />

            <label>Face Verification</label>
            <div className="camera-placeholder">
              Camera Capture Area
            </div>

           <button type="submit" className="register-btn">
            Register
            </button>

            <p className="login-redirect">
             {/* {" "} */}
            Already have an account? <Link to="/login">Login</Link>
            </p>

          </form>
        </div>
      </div>
    </>
  );
}

export default Register;
