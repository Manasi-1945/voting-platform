import { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./VoteAuth.css";
import { verifyFaceAPI, verifyOTPAPI } from "../api";

function VoteAuth() {

  const navigate = useNavigate();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  // 🔐 PROTECT ROUTE
  useEffect(() => {
    const user = localStorage.getItem("loggedUser");
    if (!user) {
      alert("❌ Please login first");
      navigate("/login");
    }
  }, [navigate]);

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

  // 🔥 VERIFY FACE + OTP
  const verifyFace = async () => {

  if (!image) {
    alert("Capture image first");
    return;
  }

  setLoading(true);

  try {

    const email = localStorage.getItem("loggedUser");

    const blob = await fetch(image).then(res => res.blob());

    const formData = new FormData();
    formData.append("user_id", email);
    formData.append("file", blob);

    const data = await verifyFaceAPI(formData);

    console.log("FACE RESPONSE:", data);   // 🔥 DEBUG

    // ❗ HANDLE ERROR FIRST
    if (data.error) {
      alert("❌ " + data.error);
      setLoading(false);
      return;
    }

    // ✅ CORRECT CHECK
    if (data.otp_required === true) {

      // ✅ Show OTP on screen if provided
      if (data.otp) {
        const userOtp = prompt(`✅ Face matched!\n\n🔐 Your OTP is: ${data.otp}\n\nEnter it below to continue voting:`);

        if (!userOtp) {
          setLoading(false);
          return;
        }

        const otpData = await verifyOTPAPI({
          user_id: email,
          otp: userOtp
        });

        if (otpData.allow_vote) {
          alert("✅ Verification successful");
          navigate("/user-vote");
        } else {
          alert("❌ Invalid OTP");
        }
      } else {
        // Fallback for production (OTP sent via email/SMS)
        const userOtp = prompt("✅ Face matched!\n\nEnter the OTP sent to your registered email:");

        if (!userOtp) {
          setLoading(false);
          return;
        }

        const otpData = await verifyOTPAPI({
          user_id: email,
          otp: userOtp
        });

        if (otpData.allow_vote) {
          alert("✅ Verification successful");
          navigate("/user-vote");
        } else {
          alert("❌ Invalid OTP");
        }
      }

    } else {
      alert("❌ Face not matched");
    }

  } catch (err) {
    console.error(err);
    alert("❌ Verification failed");
  }

  setLoading(false);
};

  return (
    <div className="auth-container">
      <div className="auth-box">

        <button className="back-btn" onClick={() => navigate(-1)}>
          ← Back
        </button>

        <h2>Face Verification</h2>

        <video ref={videoRef} autoPlay className="camera"></video>
        <canvas ref={canvasRef} style={{ display: "none" }}></canvas>

        <button onClick={startCamera}>
          Start Camera
        </button>

        <button onClick={captureImage}>
          Capture
        </button>

        {image && <img src={image} alt="preview" className="preview-img" />}

        <button onClick={verifyFace} disabled={loading}>
          {loading ? "Verifying..." : "Verify & Continue"}
        </button>

      </div>
    </div>
  );
}

export default VoteAuth;