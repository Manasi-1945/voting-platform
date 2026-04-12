import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./CreateProfile.css";
import { profileAPI } from "../api";

function CreateProfile() {

  const navigate = useNavigate();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [profile, setProfile] = useState({
    name: "",
    ward: "",
    age: "",
    gender: "",
    address: "",
    image: ""
  });

  const startCamera = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    videoRef.current.srcObject = stream;
  };

  const stopCamera = () => {
    const stream = videoRef.current.srcObject;
    if (stream) stream.getTracks().forEach(track => track.stop());
  };

  const captureImage = () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;

    const ctx = canvas.getContext("2d");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    ctx.drawImage(video, 0, 0);

    const imageData = canvas.toDataURL("image/png");

    setProfile({ ...profile, image: imageData });

    stopCamera();
  };

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (profile.age < 18) {
      alert("Age must be greater than 18");
      return;
    }

    const email = localStorage.getItem("loggedUser");

    try {

      await profileAPI({
        user_id: email,
        name: profile.name,
        ward: profile.ward,
        age: Number(profile.age),
        gender: profile.gender,
        address: profile.address
      });

      alert("✅ Profile saved successfully");

      navigate("/user-home");

    } catch (err) {
      alert("❌ Failed to save profile");
      console.error(err);
    }
  };

  return (
    <div className="profile-container">

      <div className="profile-box">

        <h2>Create Your Profile</h2>

        <form onSubmit={handleSubmit}>

          <input
            name="name"
            placeholder="Name"
            value={profile.name}
            onChange={handleChange}
            required
          />

          <input
            name="ward"
            placeholder="Ward"
            value={profile.ward}
            onChange={handleChange}
          />

          <input
            type="number"
            name="age"
            placeholder="Age"
            value={profile.age}
            onChange={handleChange}
            required
          />

          <input
            name="gender"
            placeholder="Gender"
            value={profile.gender}
            onChange={handleChange}
          />

          <input
            name="address"
            placeholder="Address"
            value={profile.address}
            onChange={handleChange}
          />

          {/* Camera */}
          <video ref={videoRef} autoPlay className="camera"></video>

          <button type="button" onClick={startCamera}>
            Start Camera
          </button>

          <button type="button" onClick={captureImage}>
            Capture
          </button>

          <canvas ref={canvasRef} style={{ display: "none" }} />

          {profile.image && (
            <img src={profile.image} alt="preview" />
          )}

          <button type="submit">
            Save Profile
          </button>

        </form>

      </div>

    </div>
  );
}

export default CreateProfile;