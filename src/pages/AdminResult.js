import { useEffect, useState } from "react";
import "./AdminResult.css";

function AdminResult() {
  const [ballot, setBallot] = useState(null);
  const [votes, setVotes] = useState({});

  useEffect(() => {
    setBallot(JSON.parse(localStorage.getItem("ballotConfig")));
    setVotes(JSON.parse(localStorage.getItem("votes")) || {});
  }, []);

  if (!ballot) {
    return (
      <div className="result-container">
        <h2>No result available</h2>
      </div>
    );
  }

  let winner = "No votes yet";
  let maxVotes = -1;

  Object.entries(votes).forEach(([name, count]) => {
    if (count > maxVotes) {
      maxVotes = count;
      winner = name;
    }
  });

  return (
    <div className="result-container">
      <h2>Election Result</h2>

      <div className="result-card">
        {ballot.candidates.map((c, i) => (
          <div key={i} className="result-row">
            <span>{c.name}</span>
            <span>{votes[c.name] || 0} votes</span>
          </div>
        ))}

        <div className="result-row nota">
          <span>NOTA</span>
          <span>{votes["NOTA"] || 0} votes</span>
        </div>
      </div>

      <h3 className="winner">Winner: {winner}</h3>
    </div>
  );
}

export default AdminResult;
