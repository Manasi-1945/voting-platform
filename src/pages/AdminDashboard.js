import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import "./AdminDashboard.css";

function AdminDashboard() {

  const navigate = useNavigate();

  // 🔐 PROTECT ROUTE
  useEffect(() => {

    const isAdmin = localStorage.getItem("adminLoggedIn");

    if (!isAdmin) {
      alert("❌ Please login as admin");
      navigate("/admin-login");
    }

  }, [navigate]);

  // 🚪 LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("adminLoggedIn");
    navigate("/admin-login");
  };

  return (
    <div className="admin-dashboard">

      <h1>Admin Dashboard</h1>
      <p>Manage elections from here</p>

      {/* 🔥 DASHBOARD CARDS */}
      <div className="dashboard-grid">

        <div
          className="dashboard-card"
          onClick={() => navigate("/admin-ballot")}
        >
          <h3>Create Ballot</h3>
          <p>Create or configure election ballot</p>
        </div>

        <div
          className="dashboard-card"
          onClick={() => navigate("/admin-history")}
        >
          <h3>Election History</h3>
          <p>View all saved elections</p>
        </div>

        <div
          className="dashboard-card"
          onClick={() => navigate("/admin-result")}
        >
          <h3>Election Results</h3>
          <p>View election results</p>
        </div>

      </div>
<br></br>
      {/* 🔥 LOGOUT BUTTON */}
      <button className="logout-btn" onClick={handleLogout}>
        Logout
      </button>

    </div>
  );
}

export default AdminDashboard;