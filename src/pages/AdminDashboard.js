import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminDashboard.css";

function AdminDashboard() {

  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [users, setUsers] = useState([]);
  const [ballot, setBallot] = useState(null);
  const [electionStatus, setElectionStatus] = useState("");
  const [activePanel, setActivePanel] = useState("dashboard");

  // REGISTER STATES
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [phone, setPhone] = useState("");
  const [ward, setWard] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [image, setImage] = useState(null);

  // LOGIN STATES
  const [loginVoterId, setLoginVoterId] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // WARD DOWNLOAD
  const [wardInput, setWardInput] = useState("");

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // 🔐 ADMIN CHECK
  useEffect(() => {
    const stored = localStorage.getItem("loggedUser");
    try {
      if (stored) {
        const u = JSON.parse(stored);
        if (u.role === "admin") setAdmin(u);
      }
    } catch {
      localStorage.removeItem("loggedUser");
    }
  }, []);

  // 🔄 LOAD USERS
  // 🔄 LOAD USERS
const fetchUsers = () => {
  fetch("http://127.0.0.1:8000/users/")
    .then(res => res.json())
    .then(setUsers)
    .catch(console.error);
};

useEffect(() => {
  fetchUsers();
  const interval = setInterval(fetchUsers, 5000);
  return () => clearInterval(interval);
}, []);
  // 🔄 LOAD BALLOT
  useEffect(() => {
    fetch("http://127.0.0.1:8000/ballot/")
      .then(res => res.json())
      .then(data => {
        setBallot(data);
        if (!data || !data.electionStartTime) {
          setElectionStatus("No election configured");
          return;
        }
        const now = new Date();
        const start = new Date(data.electionStartTime);
        const end = new Date(data.electionEndTime);
        if (now < start) setElectionStatus("Upcoming");
        else if (now > end) setElectionStatus("Completed");
        else setElectionStatus("Live");
      })
      .catch(() => setElectionStatus("No election configured"));
  }, []);

  // 🎥 CAMERA
  const startCamera = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    videoRef.current.srcObject = stream;
  };

  // 📸 CAPTURE
  const captureImage = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !video.srcObject) return alert("Start camera first");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0);
    const img = canvas.toDataURL("image/png");
    setImage(img);
    video.srcObject.getTracks().forEach(track => track.stop());
  };

  // 🔥 REGISTER USER
  const registerUser = async () => {
    if (!image) return alert("Capture face");
    if (!name || !age || !phone || !ward || !password) return alert("Fill all fields");
    if (password !== confirmPassword) return alert("Passwords mismatch");
    const blob = await fetch(image).then(res => res.blob());
    const formData = new FormData();
    formData.append("name", name);
    formData.append("age", age);
    formData.append("phone", phone);
    formData.append("ward", ward);
    formData.append("password", password);
    formData.append("file", blob);
    const res = await fetch("http://127.0.0.1:8000/signup/", { method: "POST", body: formData });
    const data = await res.json();
    alert(`Voter ID: ${data.voter_id}`);
    window.location.reload();
  };

  // 🔐 LOGIN USER
  const loginUser = async () => {
    const res = await fetch("http://127.0.0.1:8000/login/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ voter_id: loginVoterId, password: loginPassword })
    });
    const data = await res.json();
    if (!data.success) return alert("Login failed");
    localStorage.setItem("loggedUser", JSON.stringify({ voter_id: loginVoterId, ward: data.ward }));
    navigate("/user-vote-auth");
  };

  // 📥 DOWNLOAD CSV
  const downloadCSV = (data, filename) => {
    const headers = ["Voter ID", "Name", "Ward", "Status"];
    const rows = data.map(u => [u.voter_id, u.name, u.ward, u.has_voted ? "Voted" : "Not Voted"]);
    let csv = "data:text/csv;charset=utf-8," + [headers, ...rows].map(e => e.join(",")).join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csv));
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
  };

  // 📊 STATS
  // 📊 STATS (FIXED)
const activeWard = ballot?.ward;

// only users eligible for this election
const eligibleUsers = users.filter(u => u.ward === activeWard);

const votedUsers = eligibleUsers.filter(u => u.has_voted);
const notVotedUsers = eligibleUsers.filter(u => !u.has_voted);
  const wardGroups = users.reduce((acc, user) => {
    if (!acc[user.ward]) acc[user.ward] = [];
    acc[user.ward].push(user);
    return acc;
  }, {});

  if (!admin) return <div className="admin-guard"><h2>⛔ Admin Login Required</h2></div>;

  // ===== SIDEBAR ITEMS =====
  const sidebarItems = [
    { key: "dashboard",  label: "Dashboard",     icon: "📊" },
    { key: "register",   label: "Register Voter", icon: "👤" },
    { key: "login",      label: "Login Voter",    icon: "🔐" },
    { key: "ballot",     label: "Create Ballot",  icon: "🗂" },
    { key: "results",    label: "Results",        icon: "📈" },
    { key: "history",    label: "History",        icon: "📋" },
    { key: "voters",     label: "Voter List",     icon: "📄" },
  ];

  // ===== RENDER PANEL =====
  const renderPanel = () => {
    switch (activePanel) {

      // ── DASHBOARD ──────────────────────────────────────────
      case "dashboard":
        return (
          <div className="panel">
            <div className="panel-header">
              <h2>Dashboard Overview</h2>
              <span className={`election-badge ${electionStatus.toLowerCase().replace(" ", "-")}`}>
                {electionStatus}
              </span>
            </div>

            <div className="stat-grid">
              <div className="stat-card blue">
                <div className="stat-icon">👥</div>
                <div className="stat-info">
                  <span className="stat-number">{eligibleUsers.length}</span>
                  <span className="stat-label">Total Voters</span>
                </div>
              </div>

              <div className="stat-card red">
                <div className="stat-icon">✅</div>
                <div className="stat-info">
                  <span className="stat-number">{votedUsers.length}</span>
                  <span className="stat-label">Voted</span>
                </div>
              </div>

              <div className="stat-card green">
                <div className="stat-icon">⏳</div>
                <div className="stat-info">
                  <span className="stat-number">{notVotedUsers.length}</span>
                  <span className="stat-label">Not Voted</span>
                </div>
              </div>

              <div className="stat-card amber">
                <div className="stat-icon">🗺</div>
                <div className="stat-info">
                  <span className="stat-number">{Object.keys(wardGroups).length}</span>
                  <span className="stat-label">Wards</span>
                </div>
              </div>
            </div>

            <div className="quick-actions">
              <h3>Quick Actions</h3>
              <div className="action-row">
                <button className="action-btn blue"  onClick={() => setActivePanel("register")}>➕ Register Voter</button>
                <button className="action-btn red"   onClick={() => setActivePanel("login")}>🔐 Login Voter</button>
                <button className="action-btn green" onClick={() => setActivePanel("ballot")}>🗂 Create Ballot</button>
                <button className="action-btn amber" onClick={() => setActivePanel("results")}>📈 View Results</button>
              </div>
            </div>
          </div>
        );

      // ── REGISTER ───────────────────────────────────────────
      case "register":
        return (
          <div className="panel">
            <div className="panel-header">
              <h2>Register New Voter</h2>
            </div>

            <div className="form-grid">
              <div className="form-section">
                <h3>Voter Details</h3>
                <div className="field-group">
                  <label>Full Name</label>
                  <input placeholder="Enter full name" onChange={e => setName(e.target.value)} />
                </div>
                <div className="field-group">
                  <label>Age</label>
                  <input placeholder="Enter age" onChange={e => setAge(e.target.value)} />
                </div>
                <div className="field-group">
                  <label>Phone</label>
                  <input placeholder="Enter phone number" onChange={e => setPhone(e.target.value)} />
                </div>
                <div className="field-group">
                  <label>Ward</label>
                  <input placeholder="Enter ward" onChange={e => setWard(e.target.value)} />
                </div>
                <div className="field-group">
                  <label>Password</label>
                  <input type="password" placeholder="Set password" onChange={e => setPassword(e.target.value)} />
                </div>
                <div className="field-group">
                  <label>Confirm Password</label>
                  <input type="password" placeholder="Confirm password" onChange={e => setConfirmPassword(e.target.value)} />
                </div>
              </div>

              <div className="form-section">
                <h3>Face Capture</h3>
                <video ref={videoRef} autoPlay className="camera-preview" />
                <canvas ref={canvasRef} style={{ display: "none" }} />
                {image && <img src={image} alt="Captured" className="captured-preview" />}
                <div className="camera-btns">
                  <button className="btn-secondary" onClick={startCamera}>📷 Start Camera</button>
                  <button className="btn-secondary" onClick={captureImage}>📸 Capture</button>
                </div>
                <button className="btn-primary" onClick={registerUser}>✅ Register Voter</button>
              </div>
            </div>
          </div>
        );

      // ── LOGIN ──────────────────────────────────────────────
      case "login":
        return (
          <div className="panel">
            <div className="panel-header">
              <h2>Voter Login</h2>
            </div>

            <div className="login-form">
              <div className="field-group">
                <label>Voter ID</label>
                <input placeholder="Enter Voter ID" onChange={e => setLoginVoterId(e.target.value)} />
              </div>
              <div className="field-group">
                <label>Password</label>
                <input type="password" placeholder="Enter password" onChange={e => setLoginPassword(e.target.value)} />
              </div>
              <button className="btn-primary" onClick={loginUser}>🔐 Login</button>
            </div>
          </div>
        );

      // ── BALLOT ─────────────────────────────────────────────
      case "ballot":
        return (
          <div className="panel">
            <div className="panel-header">
              <h2>Create Ballot</h2>
            </div>
            <div className="redirect-card green">
              <span className="redirect-icon">🗂</span>
              <p>Configure candidates and election time window.</p>
              <button className="btn-primary" onClick={() => navigate("/admin-ballot")}>Go to Ballot Setup →</button>
            </div>
          </div>
        );

      // ── RESULTS ────────────────────────────────────────────
      case "results":
        return (
          <div className="panel">
            <div className="panel-header">
              <h2>Election Results</h2>
            </div>
            <div className="redirect-card amber">
              <span className="redirect-icon">📈</span>
              <p>View live and final election results.</p>
              <button className="btn-primary" onClick={() => navigate("/admin-result")}>Go to Results →</button>
            </div>
          </div>
        );

      // ── HISTORY ────────────────────────────────────────────
      case "history":
        return (
          <div className="panel">
            <div className="panel-header">
              <h2>Election History</h2>
            </div>
            <div className="redirect-card teal">
              <span className="redirect-icon">📋</span>
              <p>Browse past election records and reports.</p>
              <button className="btn-primary" onClick={() => navigate("/admin-history")}>Go to History →</button>
            </div>
          </div>
        );

      // ── VOTER LIST ─────────────────────────────────────────
      case "voters":
        return (
          <div className="panel">
            <div className="panel-header">
              <h2>Registered Voters</h2>
              <button className="btn-outline" onClick={() => downloadCSV(users, "all_voters.csv")}>
                ⬇ Download All CSV
              </button>
            </div>

            <div className="ward-download-row">
              <input
                className="ward-input"
                placeholder="Enter ward name to download..."
                value={wardInput}
                onChange={e => setWardInput(e.target.value)}
              />
              <button
                className="ward-download-btn"
                onClick={() => {
                  const key = wardInput.trim();
                  if (!key) return alert("Enter a ward name");
                  if (!wardGroups[key] || wardGroups[key].length === 0)
                    return alert(`No voters found in ward "${key}"`);
                  downloadCSV(wardGroups[key], `ward_${key}.csv`);
                }}
              >
                ⬇ Download Ward
              </button>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Voter ID</th>
                    <th>Name</th>
                    <th>Ward</th>
                    
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.voter_id}>
                      <td>{u.voter_id}</td>
                      <td>{u.name}</td>
                      <td>{u.ward}</td>
                      
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="admin-layout">

      {/* ── SIDEBAR ── */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span className="logo-icon">🗳</span>
          <span className="logo-text">Election<br />Portal</span>
        </div>

        <nav className="sidebar-nav">
          {sidebarItems.map(item => (
            <button
              key={item.key}
              className={`nav-item ${activePanel === item.key ? "active" : ""}`}
              onClick={() => setActivePanel(item.key)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span className="admin-tag">👤 Admin</span>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <main className="main-content">
        {/* topbar */}
        {/* topbar */}
<div className="topbar">
  <h1>Admin Dashboard</h1>
  <div className="topbar-right">
    
    <button className="topbar-btn" onClick={() => navigate("/home")}>
      ← Back
    </button>
    <button className="topbar-btn danger" onClick={() => {
      localStorage.removeItem("loggedUser");
      navigate("/");
    }}>
      ⏻ Logout
    </button>
  </div>
</div>

        {/* panel */}
        <div className="panel-wrapper">
          {renderPanel()}
        </div>
      </main>

    </div>
  );
}

export default AdminDashboard;
