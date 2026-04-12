import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminHistory.css";

function AdminHistory() {

  const navigate = useNavigate();

  const [ballot, setBallot] = useState(null);

  useEffect(() => {

    fetch("http://127.0.0.1:8000/ballot/")
      .then(res => res.json())
      .then(data => setBallot(data));

  }, []);

  if (!ballot || !ballot.electionStartTime) {
    return (
      <div className="history-container">
        <h2>No election history found</h2>
      </div>
    );
  }

  const now = new Date();
  const start = new Date(ballot.electionStartTime);
  const end = new Date(ballot.electionEndTime);

let status = "Ongoing";

if (now < start) status = "Upcoming";
if (now > end) status = "Completed";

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