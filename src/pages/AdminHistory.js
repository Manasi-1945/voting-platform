import { useEffect, useState } from "react";
import "./AdminHistory.css";

function AdminHistory() {
  const [ballot, setBallot] = useState(null);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("ballotConfig"));
    setBallot(data);
  }, []);

  if (!ballot) {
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

  return (
    <div className="history-container">
      <h2>Election History</h2>

      <div className="history-card">
        <p><b>Election:</b> {ballot.electionType}</p>
        <p><b>Ward:</b> {ballot.ward}</p>
        <p><b>Status:</b> {status}</p>
      </div>
    </div>
  );
}

export default AdminHistory;
