import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminHistory.css";

function AdminHistory() {

  const navigate = useNavigate();

  const [ballots, setBallots] = useState([]);  // ✅ array now
  const [error, setError] = useState("");

  useEffect(() => {

    fetch("http://127.0.0.1:8000/ballot/")
      .then(res => {
        if (!res.ok) {
          throw new Error("Failed to fetch ballot");
        }
        return res.json();
      })
      .then(data => {

        console.log("BALLOTS:", data);

        // ✅ HANDLE BOTH CASES (array OR object)
        if (Array.isArray(data)) {
          setBallots(data);
        } else if (data) {
          setBallots([data]);
        } else {
          setBallots([]);
        }

      })
      .catch(err => {
        console.error(err);
        setError("No election history found");
      });

  }, []);

  // ❌ ERROR STATE
  if (error) {
    return (
      <div className="history-container">
        <h2>{error}</h2>
      </div>
    );
  }

  // ❌ EMPTY DATA
  if (ballots.length === 0) {
    return (
      <div className="history-container">
        <h2>No election history found</h2>
      </div>
    );
  }

  // 🕒 IST FORMAT
  const formatIST = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  return (
    <div className="history-container">

      <button className="back-btn" onClick={() => navigate('/admin-dashboard')}>
        ← Back to Dashboard
      </button>

      <h2>Election History</h2>

      {/* ✅ LOOP THROUGH ALL BALLOTS */}
      {ballots.map((ballot, index) => {

        const now = new Date();
        const start = new Date(ballot.electionStartTime);
        const end = new Date(ballot.electionEndTime);

        let status = "Ongoing";
        if (now < start) status = "Upcoming";
        else if (now > end) status = "Completed";

        return (
          <div key={index} className="history-card">

            <p><b>Election:</b> {ballot.electionType}</p>
            <p><b>Ward:</b> {ballot.ward}</p>
            <p><b>Status:</b> {status}</p>
            <p><b>Start:</b> {formatIST(ballot.electionStartTime)}</p>
            <p><b>End:</b> {formatIST(ballot.electionEndTime)}</p>

          </div>
        );
      })}

    </div>
  );
}

export default AdminHistory;