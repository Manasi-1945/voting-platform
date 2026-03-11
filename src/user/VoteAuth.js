import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./VoteAuth.css";

function VoteAuth() {

  const navigate = useNavigate();

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [image, setImage] = useState(null);

  const startCamera = async () => {

    const stream = await navigator.mediaDevices.getUserMedia({
      video: true
    });

    videoRef.current.srcObject = stream;

  };

  const captureImage = () => {

    const video = videoRef.current;
    const canvas = canvasRef.current;

    const ctx = canvas.getContext("2d");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    ctx.drawImage(video, 0, 0);

    const img = canvas.toDataURL("image/png");

    setImage(img);

  };

  const verifyFace = () => {

    if (!image) {
      alert("Please capture image first");
      return;
    }

    // save verification flag
    localStorage.setItem("faceVerified", "true");

    // go to vote page
    navigate("/user-vote");

  };

  return (

    <div className="auth-container">

      <div className="auth-box">

        <h2>Face Verification</h2>

        <video ref={videoRef} autoPlay className="camera"></video>

        <canvas ref={canvasRef} style={{display:"none"}}></canvas>

        <button className="camera-btn" onClick={startCamera}>
          Start Camera
        </button>

        <button className="camera-btn" onClick={captureImage}>
          Capture Face
        </button>

        {image && (
          <img src={image} alt="preview" className="preview-img"/>
        )}

        <button className="verify-btn" onClick={verifyFace}>
          Verify & Continue
        </button>

      </div>

    </div>

  );
}

export default VoteAuth;