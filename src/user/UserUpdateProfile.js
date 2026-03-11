import { useEffect, useRef, useState } from "react";
import "./userRegister.css";

function UserUpdateProfile() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [image, setImage] = useState(null);

  useEffect(() => {
    navigator.mediaDevices
      .getUserMedia({ video: true })
      .then((stream) => {
        videoRef.current.srcObject = stream;
      });
  }, []);

  const captureImage = () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0);

    const imgData = canvas.toDataURL("image/png");
    setImage(imgData);
  };

  return (
    <div className="ur-container">
      <h2>Update Profile</h2>

      <form>
        <input type="text" placeholder="Full Name" />
        <input type="email" placeholder="Email" />
        <input type="text" placeholder="City" />
        <input type="text" placeholder="Ward Number" />

        <div className="camera-box">
          <video ref={videoRef} autoPlay />
          <button type="button" onClick={captureImage}>
            Capture Image
          </button>
          <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>

        {image && (
          <img src={image} alt="Captured" className="preview-img" />
        )}

        <button type="submit">Update Profile</button>
      </form>
    </div>
  );
}

export default UserUpdateProfile;
