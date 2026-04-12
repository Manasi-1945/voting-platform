import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Vote() {

  const navigate = useNavigate();

  useEffect(() => {

    const user = localStorage.getItem("loggedUser");

    if (!user) {
      // ❌ not logged in
      navigate("/login");
    } else {
      // ✅ go to face verification first
      navigate("/user-vote-auth");
    }

  }, [navigate]);

  return (
    <div style={{ padding: "30px" }}>
      <h2>Redirecting to secure voting...</h2>
    </div>
  );
}

export default Vote;