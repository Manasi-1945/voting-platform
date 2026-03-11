import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

/* PUBLIC */
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import UserHome from "./pages/UserHome";

/* ADMIN */
import AdminLogin from "./pages/AdminLogin";
import AdminRegister from "./pages/AdminRegister";
import AdminDashboard from "./pages/AdminDashboard";
import AdminBallot from "./pages/AdminBallot";
import AdminHistory from "./pages/AdminHistory";
import AdminResult from "./pages/AdminResult";

/* USER */
import CreateProfile from "./user/CreateProfile";
import UserDashboard from "./user/UserDashboard";
import VoteAuth from "./user/VoteAuth";
import VotePage from "./user/VotePage";
import VoteSuccess from "./user/VoteSuccess";
function App() {

  return (
    <Router>

      <Routes>

        {/* PUBLIC */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* USER FLOW */}
        <Route path="/create-profile" element={<CreateProfile />} />
        <Route path="/user-home" element={<UserHome />} />

        <Route path="/user-dashboard" element={<UserDashboard />} />
        <Route path="/user-vote-auth" element={<VoteAuth />} />
        <Route path="/user-vote" element={<VotePage />} />
        <Route path="/user-vote-success" element={<VoteSuccess />} />
        
      
                {/* ADMIN */}
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin-register" element={<AdminRegister />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/admin-ballot" element={<AdminBallot />} />
        <Route path="/admin-history" element={<AdminHistory />} />
        <Route path="/admin-result" element={<AdminResult />} />

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/" />} />

      </Routes>

    </Router>
  );
}

export default App;