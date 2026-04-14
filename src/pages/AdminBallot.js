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

  // 🔥 UPDATE CANDIDATE
  const handleChange = (index, field, value) => {
    const updated = [...candidates];
    updated[index][field] = value;
    setCandidates(updated);
  };

  // 🔥 PARSE TIME (12-HOUR TO 24-HOUR)
  const parseTime = (timeStr) => {
    const time = timeStr.toLowerCase().trim().replace(';', ':'); // Fix semicolon
    const match = time.match(/^(\d{1,2}):(\d{2})\s*(am|pm)?$/i);
    if (!match) return timeStr; // Assume already 24-hour

    let [_, hour, minute, period] = match;
    hour = parseInt(hour);
    minute = parseInt(minute);

    if (period === 'pm' && hour !== 12) hour += 12;
    if (period === 'am' && hour === 12) hour = 0;

    return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
  };

  // 🔥 SET START TO NOW
  const setStartToNow = () => {
    const now = new Date();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    const year = now.getFullYear();
    setStartDate(`${month}-${day}-${year}`);
    const hours24 = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    let hours12 = hours24 % 12;
    if (hours12 === 0) hours12 = 12;
    const period = hours24 >= 12 ? 'pm' : 'am';
    setStartTime(`${hours12}:${minutes} ${period}`);

    // Set end time to 1 hour later
    const endTime = new Date(now.getTime() + 60 * 60 * 1000); // Add 1 hour
    const endHours24 = endTime.getHours();
    const endMinutes = endTime.getMinutes().toString().padStart(2, '0');
    let endHours12 = endHours24 % 12;
    if (endHours12 === 0) endHours12 = 12;
    const endPeriod = endHours24 >= 12 ? 'pm' : 'am';
    setEndDate(`${month}-${day}-${year}`); // Same date
    setEndTime(`${endHours12}:${endMinutes} ${endPeriod}`);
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

    // ✅ CHECK DATE/TIME VALIDITY
    const parseDate = (dateStr) => {
      const match = dateStr.match(/^(\d{2})-(\d{2})-(\d{4})$/);
      if (!match) return null;
      const [, month, day, year] = match;
      return `${year}-${month}-${day}`;
    };

    const startIsoDate = parseDate(startDate);
    const endIsoDate = parseDate(endDate);
    if (!startIsoDate || !endIsoDate) {
      alert("❌ Invalid date format. Use MM-DD-YYYY");
      return;
    }

    const startDateTimeStr = `${startIsoDate}T${parsedStartTime}:00`;
    const endDateTimeStr = `${endIsoDate}T${parsedEndTime}:00`;
    const startDateObj = new Date(startDateTimeStr);
    const endDateObj = new Date(endDateTimeStr);
    if (isNaN(startDateObj.getTime()) || isNaN(endDateObj.getTime())) {
      alert("❌ Invalid date or time format");
      return;
    }

    const electionStartTime = startDateTimeStr;
    const electionEndTime = endDateTimeStr;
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

if (res.ok) {
  alert("✅ Ballot saved successfully");
} else {
  alert("❌ Error: " + JSON.stringify(data));
}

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

        <label>Start Date (MM-DD-YYYY)</label>
        <input type="text" value={startDate} placeholder="04-14-2026" onChange={(e) => setStartDate(e.target.value)} />

        <label>Start Time (e.g., 9:45 pm)</label>
        <input type="text" value={startTime} placeholder="9:45 pm" onChange={(e) => setStartTime(e.target.value)} />
        <button type="button" onClick={setStartToNow} style={{ marginLeft: '10px' }}>Set Start & End to Now (1hr)</button>

        <label>End Date (MM-DD-YYYY)</label>
        <input type="text" value={endDate} placeholder="04-14-2026" onChange={(e) => setEndDate(e.target.value)} />

        <label>End Time (e.g., 10:00 pm)</label>
        <input type="text" value={endTime} placeholder="10:00 pm" onChange={(e) => setEndTime(e.target.value)} />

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
          <input value={c.name} onChange={(e) => handleChange(i, "name", e.target.value)} />

          <label>Party</label>
          <input value={c.party} onChange={(e) => handleChange(i, "party", e.target.value)} />

          <label>Type</label>
          <select value={c.type} onChange={(e) => handleChange(i, "type", e.target.value)}>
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