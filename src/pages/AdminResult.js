import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminResult.css";

function AdminResult() {

  const navigate = useNavigate();

  const [votes, setVotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [electionStatus, setElectionStatus] = useState("");

  // 🔄 FETCH ELECTION STATUS
  useEffect(() => {
    fetch("http://127.0.0.1:8000/ballot/")
      .then(res => res.json())
      .then(data => {
        if (!data || !data.electionStartTime) {
          setElectionStatus("No election configured");
          return;
        }
        const now = new Date();
        const start = new Date(data.electionStartTime);
        const end = new Date(data.electionEndTime);
        if (now < start) setElectionStatus("Upcoming");
        else if (now > end) setElectionStatus("Completed");
        else setElectionStatus("Live");
      })
      .catch(() => setElectionStatus("No election configured"));
  }, []);

  // 🔄 FETCH RESULTS
  const fetchResults = () => {
    fetch("http://127.0.0.1:8000/results/")
      .then(res => res.json())
      .then(data => {
        if (data.message) {
          setMessage(data.message);
          setVotes([]);
        } else {
          const formatted = Object.entries(data).map(([candidate, voteCount]) => ({
            name: candidate,
            votes: voteCount
          }));
          setVotes(formatted);
          setMessage("");
        }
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

  // 🏆 FIND WINNER / HANDLE TIES
  let winner = "No votes yet";
  let maxVotes = -1;

  votes.forEach((c) => {
    if (c.votes > maxVotes) maxVotes = c.votes;
  });

  if (votes.length > 0 && maxVotes === 0) {
    winner = "No winner (0 votes for all)";
  } else if (votes.length > 0 && maxVotes > 0) {
    const topCandidates = votes
      .filter((c) => c.votes === maxVotes)
      .map((c) => c.name);
    winner = topCandidates.length === 1
      ? topCandidates[0]
      : `Tie between ${topCandidates.join(", ")}`;
  }

  if (loading) return <h2 className="loading">Loading results...</h2>;
  if (error)   return <h2 className="error">{error}</h2>;

  return (
    <div className="result-container">

      <button className="back-btn" onClick={() => navigate("/admin-dashboard")}>
        ← Back to Dashboard
      </button>

      <h2>Election Result</h2>

      {electionStatus === "Live" ? (

        <div className="live-block">
          <span className="live-icon">🗳</span>
          <h3>Voting is currently Live</h3>
          <p>Results will be visible once voting ends.</p>
        </div>

      ) : (
        <>
          {message && <div className="status-message">{message}</div>}

          <div className="result-card">
            {votes.length === 0 && !message ? (
              <div className="result-row empty-row">
                <span>No votes yet</span>
              </div>
            ) : (
              votes.map((c, i) => (
                <div
                  key={i}
                  className={`result-row ${c.name === winner ? "winner-row" : ""}`}
                >
                  <span className="candidate-name">{c.name}</span>
                  <span className="vote-count">{c.votes} votes</span>
                </div>
              ))
            )}
          </div>

          {votes.length > 0 && (
            <h3 className="winner">🏆 Winner: {winner}</h3>
          )}
        </>
      )}

    </div>
  );
}

export default AdminResult;
