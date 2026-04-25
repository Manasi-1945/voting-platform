import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { voteAPI } from "../api";
import "./VotePage.css";

function VotePage() {

  const navigate = useNavigate();

  const [ballot, setBallot] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState("");
  const [status, setStatus] = useState("");

  // 🕒 FORMAT TIME TO IST
  const formatIST = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  // 🔥 FETCH BALLOT FROM BACKEND
  useEffect(() => {

    const voterId = localStorage.getItem("loggedUser") ? JSON.parse(localStorage.getItem("loggedUser")).voter_id : null;

    if (!voterId) {
      alert("Voter ID not found");
      navigate("/login");
      return;
    }

    fetch(`http://127.0.0.1:8000/ballot/${voterId}`)
      .then(res => res.json())
      .then(data => {

        if (!data || !data.electionStartTime) {
          alert("No election available");
          navigate("/user-home");
          return;
        }

        setBallot(data);

        // 🕒 STATUS CHECK
        const now = new Date();
        const start = new Date(data.electionStartTime);
        const end = new Date(data.electionEndTime);

        if (now < start) {
          setStatus("Voting has not started ⏳");
        } else if (now > end) {
          setStatus("Voting has ended ❌");
        } else {
          setStatus("Voting is LIVE ✅");
        }

      })
      .catch(() => {
        alert("Failed to load ballot");
      });

  }, [navigate]);

  // 🔥 HANDLE VOTE
  const handleVote = async () => {

    if (selectedCandidate === "") {
      alert("Please select a candidate");
      return;
    }

    const voterId = localStorage.getItem("loggedUser") ? JSON.parse(localStorage.getItem("loggedUser")).voter_id : null;

    try {

      const data = await voteAPI({
        user_id: voterId,
        candidate: selectedCandidate
      });

      if (data.success) {
        alert("✅ Vote submitted successfully!");
        navigate("/vote-success");
      } else {
        alert("❌ " + (data.error || "Vote failed"));
      }

    } catch (err) {
      console.error(err);
      alert("Vote failed");
    }
  };

  return (
    <div className="vote-container">

      {ballot && (
        <>
          <h2>{ballot.electionType}</h2>
          <p>Ward: {ballot.ward}</p>

          {/* ✅ SHOW CORRECT TIME */}
          <p>Start: {formatIST(ballot.electionStartTime)}</p>
          <p>End: {formatIST(ballot.electionEndTime)}</p>

          {/* 🔥 STATUS */}
          <h3>{status}</h3>

          {/* 🔥 SHOW ONLY WHEN LIVE */}
          {status === "Voting is LIVE ✅" && (

            <>
              <div className="candidate-grid">

                {ballot.candidates.map((c, index) => (

                  <label key={index} className="candidate-card">

                    <input
                      type="radio"
                      name="candidate"
                      value={index}
                      onChange={(e) => setSelectedCandidate(Number(e.target.value))}
                    />

                    <div className="candidate-content">
                      <h3>{c.name}</h3>
                      <p>{c.party}</p>
                    </div>

                  </label>

                ))}

                {/* NOTA */}
                <label className="candidate-card">

                  <input
                    type="radio"
                    name="candidate"
                    value={-1}
                    onChange={(e) => setSelectedCandidate(Number(e.target.value))}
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
      )}

    </div>
  );
}

export default VotePage;