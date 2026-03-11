import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Vote() {
  const navigate = useNavigate();

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("userLoggedIn");

    if (!isLoggedIn) {
      // user not logged in → send to login page
      navigate("/login");
    }
  }, [navigate]);

  return (
    <div style={{ padding: "30px" }}>
      <h2>Voting Page</h2>
      <p>Welcome! You can now vote.</p>

      {/* Voting UI will be added here later */}
      
      <br /><br />
      <button
        onClick={() => {
          localStorage.removeItem("userLoggedIn");
          navigate("/login");
        }}
      >
        Logout
      </button>
    </div>
  );
}

export default Vote;
