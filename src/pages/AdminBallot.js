import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminBallot.css";

function AdminBallot() {

  const navigate = useNavigate();

  const [electionType, setElectionType] = useState("");
  const [ward, setWard] = useState("");
  const [totalVoters, setTotalVoters] = useState("");

  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("");

  const [candidateCount, setCandidateCount] = useState(0);
  const [candidates, setCandidates] = useState([]);

  // 🔥 HANDLE CANDIDATE COUNT
  const handleCandidateCount = (count) => {
    setCandidateCount(count);
    const temp = [];
    for (let i = 0; i < count; i++) {
      temp.push({ name: "", party: "", type: "" });
    }
    setCandidates(temp);
  };

  // 🔥 PARSE TIME (12-HOUR TO 24-HOUR)
  const parseTime = (timeStr) => {
    const time = timeStr.toLowerCase().trim().replace(';', ':'); // Fix semicolon
    const match = time.match(/^(\d{1,2}):(\d{2})\s*(am|pm)?$/);
    if (!match) return timeStr; // Assume already 24-hour

    let [_, hour, minute, period] = match;
    hour = parseInt(hour);
    minute = parseInt(minute);

    if (period === 'pm' && hour !== 12) hour += 12;
    if (period === 'am' && hour === 12) hour = 0;

    return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
  };

  // 🔥 UPDATE CANDIDATE
  const handleChange = (index, field, value) => {
    const updated = [...candidates];
    updated[index][field] = value;
    setCandidates(updated);
  };

  // 🔥 SAVE BALLOT
  const handleSave = async () => {

    // ✅ VALIDATION
    if (!electionType || !ward || !totalVoters) {
      alert("❌ Fill all election details");
      return;
    }

    if (!startDate || !startTime || !endDate || !endTime) {
      alert("❌ Set election time");
      return;
    }

    const parsedStartTime = parseTime(startTime);
    const parsedEndTime = parseTime(endTime);

    if (!parsedStartTime.match(/^\d{2}:\d{2}$/) || !parsedEndTime.match(/^\d{2}:\d{2}$/)) {
      alert("❌ Invalid time format. Use HH:MM am/pm or 24-hour format");
      return;
    }

    if (candidateCount === 0) {
      alert("❌ Add candidates");
      return;
    }

    for (let c of candidates) {
      if (!c.name || !c.party) {
        alert("❌ Fill all candidate details");
        return;
      }
    }

    const electionStartTime = new Date(`${startDate}T${parsedStartTime}`);
    const electionEndTime = new Date(`${endDate}T${parsedEndTime}`);

    // ✅ TIME VALIDATION
    if (new Date(electionStartTime) >= new Date(electionEndTime)) {
      alert("❌ End time must be after start time");
      return;
    }

    // ✅ PREVENT PAST TIME
    if (new Date(electionEndTime) < new Date()) {
      alert("❌ End time already passed");
      return;
    }

    const ballotData = {
      electionType,
      ward,
      totalVoters: Number(totalVoters),   // ✅ FIXED
      electionStartTime,
      electionEndTime,
      candidates
    };

    try {

      const res = await fetch("http://127.0.0.1:8000/admin/save-ballot/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(ballotData)
      });

      const data = await res.json();

      alert("✅ Ballot saved successfully");

      // 🔄 RESET FORM
      setElectionType("");
      setWard("");
      setTotalVoters("");
      setStartDate("");
      setStartTime("");
      setEndDate("");
      setEndTime("");
      setCandidateCount(0);
      setCandidates([]);

    } catch (err) {
      alert("❌ Failed to save ballot");
      console.error(err);
    }
  };

  return (
    <div className="ballot-container">

      <button className="back-btn" onClick={() => navigate('/admin-dashboard')}>
        ← Back to Dashboard
      </button>

      <h2>Create Election Ballot</h2>

      {/* BASIC INFO */}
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

      {/* TIME */}
      <div className="section">

        <h3>Election Time</h3>

        <label>Start Date</label>
        <input type="date" onChange={(e) => setStartDate(e.target.value)} />

        <label>Start Time (e.g., 9:45 pm)</label>
        <input type="text" placeholder="9:45 pm" onChange={(e) => setStartTime(e.target.value)} />

        <label>End Date</label>
        <input type="date" onChange={(e) => setEndDate(e.target.value)} />

        <label>End Time (e.g., 10:00 pm)</label>
        <input type="text" placeholder="10:00 pm" onChange={(e) => setEndTime(e.target.value)} />

      </div>

      {/* CANDIDATES */}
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
          <input onChange={(e) => handleChange(i, "name", e.target.value)} />

          <label>Party</label>
          <input onChange={(e) => handleChange(i, "party", e.target.value)} />

          <label>Type</label>
          <select onChange={(e) => handleChange(i, "type", e.target.value)}>
            <option value="">Select</option>
            <option>Party</option>
            <option>Independent</option>
          </select>

        </div>
      ))}

      {/* NOTA */}
      <div className="nota-card">
        <strong>NOTA</strong> – Included
      </div>

      {/* SAVE */}
      <button className="save-btn" onClick={handleSave}>
        Save Ballot
      </button>

    </div>
  );
}

export default AdminBallot;