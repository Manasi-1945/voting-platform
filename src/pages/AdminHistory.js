import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminHistory.css";

function AdminHistory() {

  const navigate = useNavigate();

  const [ballot, setBallot] = useState(null);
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
        console.log("BALLOT:", data);

        if (!data || !data.electionStartTime) {
          setBallot(null);
        } else {
          setBallot(data);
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

  // ❌ NO DATA
  if (!ballot) {
    return (
      <div className="history-container">
        <h2>No election history found</h2>
      </div>
    );
  }

  // ✅ STATUS CALCULATION
  const now = new Date();
  const start = new Date(ballot.electionStartTime);
  const end = new Date(ballot.electionEndTime);

  let status = "Ongoing";

  if (now < start) status = "Upcoming";
  else if (now > end) status = "Completed";

  // ✅ IST FORMAT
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

      <div className="history-card">

        <p><b>Election:</b> {ballot.electionType}</p>
        <p><b>Ward:</b> {ballot.ward}</p>
        <p><b>Status:</b> {status}</p>
        <p><b>Start:</b> {formatIST(ballot.electionStartTime)}</p>
        <p><b>End:</b> {formatIST(ballot.electionEndTime)}</p>

      </div>

    </div>
  );
}

export default AdminHistory;