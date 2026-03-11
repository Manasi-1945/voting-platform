import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./VotePage.css";

function VotePage() {

  const navigate = useNavigate();

  const [ballot, setBallot] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState("");

  useEffect(() => {

    const ballotData = JSON.parse(localStorage.getItem("ballotConfig"));

    if (!ballotData) {
      alert("No election available");
      navigate("/user-home");
      return;
    }

    setBallot(ballotData);

  }, [navigate]);



  const handleVote = () => {

    if (!selectedCandidate) {
      alert("Please select a candidate");
      return;
    }

    const email = localStorage.getItem("loggedUser");

    let votes = JSON.parse(localStorage.getItem("votes")) || {};

    if (votes[email]) {
      alert("You have already voted!");
      navigate("/user-home");
      return;
    }

    votes[email] = selectedCandidate;

    localStorage.setItem("votes", JSON.stringify(votes));

    alert("Vote submitted successfully!");

    // remove verification flag
    localStorage.removeItem("faceVerified");

    navigate("/user-home");

  };



  if (!ballot) {
    return <h2 style={{textAlign:"center"}}>Loading ballot...</h2>;
  }

  return (

    <div className="vote-container">

      <h2>{ballot.electionType}</h2>
      <p>Ward: {ballot.ward}</p>

      <div className="candidate-grid">

        {ballot.candidates.map((c, index) => (

          <label key={index} className="candidate-card">

            <input
              type="radio"
              name="candidate"
              value={c.name}
              onChange={(e) => setSelectedCandidate(e.target.value)}
            />

            <div className="candidate-content">

              {c.candidateImage && (
                <img
                  src={c.candidateImage}
                  alt="candidate"
                  className="candidate-photo"
                />
              )}

              <h3>{c.name}</h3>

              <p>{c.party}</p>

              {c.partyImage && (
                <img
                  src={c.partyImage}
                  alt="symbol"
                  className="party-symbol"
                />
              )}

            </div>

          </label>

        ))}

        <label className="candidate-card">

          <input
            type="radio"
            name="candidate"
            value="NOTA"
            onChange={(e) => setSelectedCandidate(e.target.value)}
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

    </div>

  );
}

export default VotePage;