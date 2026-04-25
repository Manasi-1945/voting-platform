import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";
import { loginAPI } from "../api";

function Login() {

  const navigate = useNavigate();

  const [voterId, setVoterId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!voterId || !password) {
      setError("Enter Voter ID and password");
      setLoading(false);
      return;
    }

    try {
      const data = await loginAPI({
        voter_id: voterId,
        password: password
      });

      if (!data.success) {
        setError(data.message);
        setLoading(false);
        return;
      }

      localStorage.setItem("loggedUser", JSON.stringify({
        voter_id: voterId,
        ward: data.ward
      }));

      navigate("/user-vote-auth");

    } catch (err) {
      setError("Login failed");
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <h2>User Login</h2>

      {error && <p>{error}</p>}

      <form onSubmit={handleLogin}>
        <input
          placeholder="Voter ID"
          value={voterId}
          onChange={(e) => setVoterId(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button type="submit">
          {loading ? "Loading..." : "Login"}
        </button>
      </form>

      <Link to="/register">Register</Link>
    </div>
  );
}

export default Login;