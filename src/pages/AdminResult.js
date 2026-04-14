import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminResult.css";

function AdminResult() {

  const navigate = useNavigate();

  const [votes, setVotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchResults = () => {
    fetch("http://127.0.0.1:8000/results/")
      .then(res => res.json())
      .then(data => {
        // data should be like: {"A": 5, "B": 3, "C": 2}
        const formatted = Object.entries(data).map(([candidate, voteCount]) => ({
          name: candidate,  // Use actual candidate name instead of "Candidate {key}"
          votes: voteCount
        }));

        setVotes(formatted);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching results:", err);
        setError("Failed to load results");
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchResults();

    const interval = setInterval(fetchResults, 5000);
    return () => clearInterval(interval);
  }, []);

  // 🏆 FIND WINNER
  let winner = "No votes yet";
  let maxVotes = -1;

  votes.forEach((c) => {
    if (c.votes > maxVotes) {
      maxVotes = c.votes;
      winner = c.name;
    }
  });

  if (loading) return <h2 className="loading">Loading results...</h2>;
  if (error) return <h2 className="error">{error}</h2>;

  return (
    <div className="result-container">

      <button className="back-btn" onClick={() => navigate('/admin-dashboard')}>
        ← Back to Dashboard
      </button>

      <h2>Election Result</h2>

      <div className="result-card">
        {votes.map((c, i) => (
          <div
            key={i}
            className={`result-row ${c.name === winner ? "winner-row" : ""}`}
          >
            <span>{c.name}</span>
            <span>{c.votes} votes</span>
          </div>
        ))}
      </div>

      <h3 className="winner">🏆 Winner: {winner}</h3>

    </div>
  );
}

export default AdminResult;