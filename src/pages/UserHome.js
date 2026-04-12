import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./UserHome.css";

function UserHome() {

  const navigate = useNavigate();

  const [currentElection, setCurrentElection] = useState(null);
  const [upcomingCount, setUpcomingCount] = useState(0);

  useEffect(() => {

    fetch("http://127.0.0.1:8000/ballot/")
      .then(res => res.json())
      .then(ballot => {

        if (!ballot || !ballot.electionStartTime) return;

        const now = new Date();
        const start = new Date(ballot.electionStartTime);
        const end = new Date(ballot.electionEndTime);

        if (now >= start && now <= end) {
          setCurrentElection(ballot);
        } else if (now < start) {
          setUpcomingCount(1);
        }

      });

  }, []);

  // 🔥 OPEN CURRENT
  const openCurrentElection = () => {

    if (!currentElection) {
      alert("No election currently running");
      return;
    }

    navigate("/user-vote-auth"); // 🔐 secure flow
  };

  // 🔥 OPEN UPCOMING
  const openUpcomingElection = () => {

    if (upcomingCount === 0) {
      alert("No upcoming elections");
    } else {
      alert("Election has not started yet");
    }

  };

  return (

    <div className="user-home">

      <h1>Welcome to Voting Portal</h1>

      <div className="election-section">

        {/* CURRENT ELECTION */}
        <div
          className="election-card"
          onClick={openCurrentElection}
        >

          <h2>Current Election</h2>

          {currentElection ? (
            <div>
              <p>{currentElection.electionType}</p>
              <p>Ward: {currentElection.ward}</p>
            </div>
          ) : (
            <p>No election running</p>
          )}

        </div>

        {/* UPCOMING */}
        <div
          className="election-card"
          onClick={openUpcomingElection}
        >

          <h2>Upcoming Elections</h2>

          <div className="count-box">
            {upcomingCount}
          </div>

        </div>

      </div>

    </div>
  );
}

export default UserHome;