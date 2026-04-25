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
    const stored = localStorage.getItem("loggedUser");
    if (!stored) {
      navigate("/login");
    }
  }, [navigate]);

  // 🎥 Start Camera
  const startCamera = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    videoRef.current.srcObject = stream;
  };

  const stopCamera = () => {
    const stream = videoRef.current.srcObject;
    if (stream) stream.getTracks().forEach(track => track.stop());
  };

  // 📸 Capture
  const captureImage = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0);

    const img = canvas.toDataURL("image/png");
    setImage(img);

    stopCamera();
  };

  // 🔥 VERIFY
  

       const verifyFace = async () => {

  if (!image) {
    alert("Capture image first");
    return;
  }

  try {
    const stored = JSON.parse(localStorage.getItem("loggedUser"));
    const voterId = stored.voter_id;   // ✅ FIX

    const blob = await fetch(image).then(res => res.blob());

    const formData = new FormData();
    formData.append("voter_id", voterId);   // ✅ FIX
    formData.append("file", blob);

    const data = await verifyFaceAPI(formData);

    console.log("FACE RESPONSE:", data);

    if (!data.success) {
      alert("❌ " + (data.message || data.error));
      return;
    }

    if (data.otp_required) {

      const userOtp = prompt(`OTP: ${data.otp}`);

      const otpData = await verifyOTPAPI({
        voter_id: voterId,   // ✅ FIX
        otp: userOtp
      });

      if (otpData.allow_vote) {
        alert("✅ Verified");
        navigate("/user-vote");
      } else {
        alert("❌ Wrong OTP");
      }

    } else {
      alert("❌ Face not matched");
    }

  } catch (err) {
    console.error(err);
    alert("Verification failed");
  }
};
    

  return (
    <div className="auth-container">
      <div className="auth-box">

        <h2>Face Verification</h2>

        <video ref={videoRef} autoPlay className="camera"></video>
        <canvas ref={canvasRef} style={{ display: "none" }}></canvas>

        <button onClick={startCamera}>Start Camera</button>
        <button onClick={captureImage}>Capture</button>

        {image && <img src={image} className="preview-img" />}

        <button onClick={verifyFace}>
          {loading ? "Verifying..." : "Verify & Continue"}
        </button>

      </div>
    </div>
  );
}

export default VoteAuth;