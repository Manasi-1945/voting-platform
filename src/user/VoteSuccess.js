import "./userVote.css";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

function VoteSuccess() {

  const navigate = useNavigate();

  // 🔐 PROTECT PAGE
  useEffect(() => {
    const user = localStorage.getItem("loggedUser");

    if (!user) {
      navigate("/login");
    }
  }, [navigate]);

  return (
    <div className="uv-container">

      <h2>✅ Vote Submitted Successfully</h2>
      <p>Thank you for voting!</p>

      {/* 🔥 ACTION BUTTONS */}
      <div style={{ marginTop: "20px" }}>

        <button onClick={() => navigate("/user-home")}>
          Go to Dashboard
        </button>

        <button
          onClick={() => {
            localStorage.removeItem("loggedUser");
            localStorage.removeItem("userLoggedIn");
            navigate("/login");
          }}
          style={{ marginLeft: "10px" }}
        >
          Logout
        </button>

      </div>

    </div>
  );
}

export default VoteSuccess;