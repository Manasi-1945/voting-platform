import "./Register.css";
import { Link, useNavigate } from "react-router-dom";
import { useRef, useState } from "react";
import { signupAPI } from "../api";

function Register() {

  const navigate = useNavigate();

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [image, setImage] = useState(null);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");   // ✅ added
  const [name, setName] = useState("");           // ✅ added

  // 🎥 Start Camera
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      videoRef.current.srcObject = stream;
    } catch (err) {
      alert("Camera permission denied");
    }
  };

  // 🛑 Stop Camera
  const stopCamera = () => {
    const stream = videoRef.current.srcObject;
    if (stream) stream.getTracks().forEach(track => track.stop());
  };

  // 📸 Capture Image
  const captureImage = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    const ctx = canvas.getContext("2d");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    ctx.drawImage(video, 0, 0);

    const img = canvas.toDataURL("image/png");
    setImage(img);

    stopCamera();
  };

  // ✅ HANDLE SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!image) {
      alert("Please capture your face");
      return;
    }

    if (!email || !password || !name) {
      alert("All fields required");
      return;
    }

    try {
      const blob = await fetch(image).then(res => res.blob());

      const formData = new FormData();
      formData.append("user_id", email);
      formData.append("password", password);   // ✅ FIX
      formData.append("name", name);           // ✅ extra
      formData.append("file", blob);

      await signupAPI(formData);

      setMessage("✅ Registration Successful!");

      setTimeout(() => {
        navigate("/login");
      }, 2000);

    } catch (err) {
      alert("Registration failed");
      console.error(err);
    }
  };

  return (
    <>
      <nav className="navbar">
        <div className="nav-logo">
          National Election Portal
        </div>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/login">Login</Link>
          <Link to="/admin-login">Admin</Link>
        </div>
      </nav>

      <div className="register-container">
        <div className="register-box">
          <h2>Voter Registration</h2>

          {message && <p className="success-msg">{message}</p>}

          <form onSubmit={handleSubmit}>

            <label>Full Name</label>
            <input
              type="text"
              placeholder="Enter full name"
              required
              onChange={(e) => setName(e.target.value)}
            />

            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter email"
              required
              onChange={(e) => setEmail(e.target.value)}
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter password"
              required
              onChange={(e) => setPassword(e.target.value)}
            />

            <label>Confirm Password</label>
            <input type="password" placeholder="Confirm password" required />

            <label>Face Verification</label>

            <video ref={videoRef} autoPlay className="camera"></video>

            <button type="button" onClick={startCamera}>
              Start Camera
            </button>

            <button type="button" onClick={captureImage}>
              Capture Image
            </button>

            <canvas ref={canvasRef} style={{ display: "none" }}></canvas>

            {image && (
              <img src={image} alt="preview" className="preview-img"/>
            )}

            <button type="submit" className="register-btn">
              Register
            </button>

            <p className="login-redirect">
              Already have an account? <Link to="/login">Login</Link>
            </p>

          </form>
        </div>
      </div>
    </>
  );
}

export default Register;