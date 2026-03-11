import React, { useEffect, useState } from "react";

const VotePage = () => {
  const [ballot, setBallot] = useState(null);
  const [status, setStatus] = useState("");
  const [selectedCandidate, setSelectedCandidate] = useState("");

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("ballot"));

    if (!data) {
      setStatus("No ballot available");
      return;
    }

    setBallot(data);

    const now = new Date();
    const start = new Date(data.startDateTime);
    const end = new Date(data.endDateTime);

    if (now < start) setStatus("Voting has not started ⏳");
    else if (now > end) setStatus("Voting has ended ❌");
    else setStatus("Voting is LIVE ✅");
  }, []);

  const handleVote = () => {
    if (!selectedCandidate) {
      alert("Please select a candidate");
      return;
    }
    alert(`Vote cast for ${selectedCandidate} 🗳️`);
  };

  return (
    <div style={{ padding: "30px" }}>
      <h2>User Voting Page</h2>

      {ballot && (
        <>
          <h3>{ballot.title}</h3>
          <p>{ballot.description}</p>

          <h4>{status}</h4>

          {status === "Voting is LIVE ✅" &&
            ballot.candidates.map((c, i) => (
              <div key={i}>
                <input
                  type="radio"
                  name="candidate"
                  value={c}
                  onChange={(e) => setSelectedCandidate(e.target.value)}
                />
                {c}
              </div>
            ))}

          {status === "Voting is LIVE ✅" && (
            <button onClick={handleVote}>Submit Vote</button>
          )}
        </>
      )}
    </div>
  );
};

export default VotePage;
