import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { voteAPI } from "../api";
import "./VotePage.css";

function VotePage() {

  const navigate = useNavigate();

  const [ballot, setBallot] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState("");
  const [status, setStatus] = useState("");

  const formatIST = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  useEffect(() => {

    const stored = localStorage.getItem("loggedUser");
    const voterId = stored ? JSON.parse(stored).voter_id : null;

    if (!voterId) {
      alert("Voter ID not found");
      navigate("/login");
      return;
    }

    // 🔥 FETCH BALLOTS
    fetch(`http://127.0.0.1:8000/ballot/${voterId}`)
      .then(res => res.json())
      .then(data => {

        console.log("BALLOT:", data);

        const ballots = Array.isArray(data) ? data : data ? [data] : [];

        if (ballots.length === 0) {
          alert("No election available");
          navigate("/user-home");
          return;
        }

        const now = new Date();

        // ✅ FIND ACTIVE ELECTION
        const active = ballots.find(b =>
          new Date(b.electionStartTime) <= now &&
          new Date(b.electionEndTime) >= now
        );

        if (!active) {
          alert("No active election right now");
          navigate("/user-home");
          return;
        }

        setBallot(active);

        // ✅ STATUS
        const start = new Date(active.electionStartTime);
        const end = new Date(active.electionEndTime);

        if (now < start) setStatus("Voting has not started ⏳");
        else if (now > end) setStatus("Voting has ended ❌");
        else setStatus("Voting is LIVE ✅");

        // 🔐 CHECK DOUBLE VOTING (NOW CORRECT POSITION)
        const ballotId = active._id;

        fetch(`http://127.0.0.1:8000/check-voted/${voterId}/${ballotId}`)
          .then(res => res.json())
          .then(result => {
            if (result.has_voted) {
              alert("You have already voted in this election");
              navigate("/user-home");
            }
          });

      })
      .catch(() => {
        alert("Failed to load ballot");
      });

  }, [navigate]);

  const handleVote = async () => {

    if (selectedCandidate === "") {
      alert("Please select a candidate");
      return;
    }

    const stored = localStorage.getItem("loggedUser");
    const voterId = stored ? JSON.parse(stored).voter_id : null;

    try {

      const data = await voteAPI({
        voter_id: voterId,   // ✅ correct key
        candidate: selectedCandidate
      });

      console.log("Vote Response:", data);

      if (data.success) {
        alert("✅ Vote submitted successfully!");
        navigate("/vote-success");
      } else {
        alert("❌ " + (data.message || data.error));
      }

    } catch (err) {
      console.error(err);
      alert("Vote failed");
    }
  };

  return (
    <div className="vote-container">

      {ballot ? (
        <>
          <h2>{ballot.electionType}</h2>
          <p>Ward: {ballot.ward}</p>

          <p>Start: {formatIST(ballot.electionStartTime)}</p>
          <p>End: {formatIST(ballot.electionEndTime)}</p>

          <h3>{status}</h3>

          {status === "Voting is LIVE ✅" && (
            <>
              <div className="candidate-grid">

                {ballot.candidates.map((c, index) => (
                  <label key={index} className="candidate-card">
                    <input
                      type="radio"
                      name="candidate"
                      value={index}
                      onChange={(e) =>
                        setSelectedCandidate(Number(e.target.value))
                      }
                    />
                    <div className="candidate-content">
                      <h3>{c.name}</h3>
                      <p>{c.party}</p>
                    </div>
                  </label>
                ))}

                <label className="candidate-card">
                  <input
                    type="radio"
                    name="candidate"
                    value={-1}
                    onChange={(e) =>
                      setSelectedCandidate(Number(e.target.value))
                    }
                  />
                  <div className="candidate-content">
                    <h3>NOTA</h3>
                    <p>None of the Above</p>
                  </div>
                </label>

              </div>

              <button className="vote-btn" onClick={handleVote}>
                Submit Vote
              </button>
            </>
          )}
        </>
      ) : (
        <h3>No ballot available</h3>
      )}

    </div>
  );
}

export default VotePage;