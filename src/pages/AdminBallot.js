import { useState } from "react";
import "./AdminBallot.css";

function AdminBallot() {
  const [electionType, setElectionType] = useState("");
  const [ward, setWard] = useState("");
  const [totalVoters, setTotalVoters] = useState("");

  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("");

  const [candidateCount, setCandidateCount] = useState(0);
  const [candidates, setCandidates] = useState([]);

  const electionStartTime =
    startDate && startTime ? new Date(`${startDate}T${startTime}`) : null;
  const electionEndTime =
    endDate && endTime ? new Date(`${endDate}T${endTime}`) : null;

  const handleCandidateCount = (count) => {
    setCandidateCount(count);
    const temp = [];
    for (let i = 0; i < count; i++) {
      temp.push({ name: "", party: "", type: "" });
    }
    setCandidates(temp);
  };

  const handleChange = (index, field, value) => {
    const updated = [...candidates];
    updated[index][field] = value;
    setCandidates(updated);
  };

  const handleSave = () => {
    if (!electionType || !ward || !totalVoters || candidateCount === 0) {
      alert("Fill all details");
      return;
    }

    if (electionStartTime >= electionEndTime) {
      alert("End time must be after start time");
      return;
    }

    const ballotData = {
      electionType,
      ward,
      totalVoters,
      electionStartTime,
      electionEndTime,
      candidates,
      notaIncluded: true
    };

    localStorage.setItem("ballotConfig", JSON.stringify(ballotData));
    alert("✅ Ballot saved successfully");
  };

  return (
    <div className="ballot-container">
      <h2>Create Election Ballot</h2>

      <div className="section">
        <label>Election Type</label>
        <input
          value={electionType}
          onChange={(e) => setElectionType(e.target.value)}
        />

        <label>Ward / Area</label>
        <input
          value={ward}
          onChange={(e) => setWard(e.target.value)}
        />

        <label>Total Voters</label>
        <input
          type="number"
          value={totalVoters}
          onChange={(e) => setTotalVoters(e.target.value)}
        />
      </div>

      <div className="section">
        <h3>Election Time</h3>

        <label>Start Date</label>
        <input type="date" onChange={(e) => setStartDate(e.target.value)} />

        <label>Start Time</label>
        <input type="time" onChange={(e) => setStartTime(e.target.value)} />

        <label>End Date</label>
        <input type="date" onChange={(e) => setEndDate(e.target.value)} />

        <label>End Time</label>
        <input type="time" onChange={(e) => setEndTime(e.target.value)} />
      </div>

      <div className="section">
        <label>Number of Candidates</label>
        <select onChange={(e) => handleCandidateCount(Number(e.target.value))}>
          <option value="">Select</option>
          <option value="2">2</option>
          <option value="3">3</option>
          <option value="4">4</option>
        </select>
      </div>

      {candidates.map((c, i) => (
        <div key={i} className="candidate-form">
          <h4>Candidate {i + 1}</h4>

          <label>Name</label>
          <input
            onChange={(e) => handleChange(i, "name", e.target.value)}
          />

          <label>Party</label>
          <input
            onChange={(e) => handleChange(i, "party", e.target.value)}
          />

          <label>Type</label>
          <select
            onChange={(e) => handleChange(i, "type", e.target.value)}
          >
            <option value="">Select</option>
            <option>Party</option>
            <option>Independent</option>
          </select>
        </div>
      ))}

      <div className="nota-card">
        <strong>NOTA</strong> – Included
      </div>

      <button className="save-btn" onClick={handleSave}>
        Save Ballot
      </button>
    </div>
  );
}

export default AdminBallot;
