import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import "./userDashboard.css";

function UserDashboard() {

  const navigate = useNavigate();

  // 🔐 PROTECT ROUTE
  useEffect(() => {

    const user = localStorage.getItem("loggedUser");

    if (!user) {
      alert("❌ Please login first");
      navigate("/login");
    }

  }, [navigate]);

  // 🚪 LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("loggedUser");
    localStorage.removeItem("userLoggedIn");
    navigate("/login");
  };

  return (
    <div className="ud-container">

      <h1>User Dashboard</h1>

      <div className="ud-cards">

        {/* UPDATE PROFILE */}
        <div
          className="ud-card"
          onClick={() => navigate("/user-update-profile")}
        >
          Update Profile
        </div>

        {/* VOTE */}
        <div
          className="ud-card"
          onClick={() => navigate("/user-vote-auth")}
        >
          Vote
        </div>

      </div>

      {/* 🔥 LOGOUT */}
      <button className="logout-btn" onClick={handleLogout}>
        Logout
      </button>

    </div>
  );
}

export default UserDashboard;