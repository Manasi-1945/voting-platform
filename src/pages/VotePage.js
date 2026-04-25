import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { voteAPI } from "../api";

const VotePage = () => {

  const navigate = useNavigate();

  const [ballot, setBallot] = useState(null);
  const [status, setStatus] = useState("");
  const [selectedCandidate, setSelectedCandidate] = useState("");

  // 🔥 FETCH BALLOT + SET STATUS
  useEffect(() => {

    fetch("http://127.0.0.1:8000/ballot/")
      .then(res => res.json())
      .then(data => {

        setBallot(data);

        if (!data) return;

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

      });

  }, []);

  // 🔥 HANDLE VOTE
  const handleVote = async () => {

    if (!selectedCandidate) {
      alert("Please select a candidate");
      return;
    }

    const email = localStorage.getItem("loggedUser");

    const res = await voteAPI({
      user_id: email,
      candidate: selectedCandidate
    });

    const data = await res.json();

    if (data.success) {
      alert("✅ Vote submitted successfully!");
      navigate("/admin-dashboard");
    } else {
      alert(data.message);
    }
  };

  return (

    
    <div style={{ padding: "30px" }}>
      <button onClick={() => navigate("/admin-dashboard")}>
      ← Back to Dashboard
    </button>

    
      <h2>User Voting Page</h2>

      {ballot ? (
        <>
          {/* ✅ FIXED FIELD NAMES */}
          <h3>{ballot.electionType}</h3>
          <p>Ward: {ballot.ward}</p>

          <h4>{status}</h4>

          {/* 🔥 SHOW CANDIDATES ONLY WHEN LIVE */}
          {status === "Voting is LIVE ✅" &&
            ballot.candidates.map((c, i) => (
              <div key={i}>
                <input
                  type="radio"
                  name="candidate"
                  value={i}
                  onChange={(e) => setSelectedCandidate(e.target.value)}
                />
                {c.name} ({c.party})
              </div>
            ))}

          {/* 🔥 NOTA */}
          {status === "Voting is LIVE ✅" && (
            <div>
              <input
                type="radio"
                name="candidate"
                value="NOTA"
                onChange={(e) => setSelectedCandidate(e.target.value)}
              />
              NOTA
            </div>
          )}

          {/* 🔥 SUBMIT BUTTON */}
          {status === "Voting is LIVE ✅" && (
            <button onClick={handleVote}>
              Submit Vote
            </button>
          )}
        </>
      ) : (
        <h3>No ballot available</h3>
      )}
    </div>
  );
};

export default VotePage;