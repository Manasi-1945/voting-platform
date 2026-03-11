import { useNavigate } from "react-router-dom";
import "./userDashboard.css";

function UserDashboard() {
  const navigate = useNavigate();

  return (
    <div className="ud-container">
      <h1>User Dashboard</h1>

      <div className="ud-cards">
        <div className="ud-card" onClick={() => navigate("/user-update-profile")}>
          Update Profile
        </div>

        <div className="ud-card" onClick={() => navigate("/user-vote-auth")}>
          Vote
        </div>
      </div>
    </div>
  );
}

export default UserDashboard;
