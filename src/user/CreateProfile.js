import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./CreateProfile.css";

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

  const captureImage = () => {

    const canvas = canvasRef.current;
    const video = videoRef.current;

    const ctx = canvas.getContext("2d");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    ctx.drawImage(video, 0, 0);

    const imageData = canvas.toDataURL("image/png");

    setProfile({
      ...profile,
      image: imageData
    });
  };

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {

    e.preventDefault();

    if (profile.age < 18) {
      alert("Age must be greater than 18");
      return;
    }

    if (!profile.image) {
      alert("Please capture your image");
      return;
    }

    const email = localStorage.getItem("loggedUser");

    let profiles = JSON.parse(localStorage.getItem("profiles")) || {};

    profiles[email] = profile;

    localStorage.setItem("profiles", JSON.stringify(profiles));

    alert("Profile created successfully");

    navigate("/user-home");
  };

  return (
    <div className="profile-container">

      <div className="profile-box">

        <h2>Create Your Profile</h2>

        <form onSubmit={handleSubmit}>

          <label>Name</label>
          <input
            name="name"
            value={profile.name}
            onChange={handleChange}
            required
          />

          <label>Ward</label>
          <select
            name="ward"
            value={profile.ward}
            onChange={handleChange}
            required
          >
            <option value="">Select Ward</option>
            <option value="A">Ward A</option>
            <option value="B">Ward B</option>
            <option value="C">Ward C</option>
            <option value="D">Ward D</option>
          </select>

          <label>Age</label>
          <input
            type="number"
            name="age"
            value={profile.age}
            onChange={handleChange}
            required
          />

          <label>Gender</label>
          <select
            name="gender"
            value={profile.gender}
            onChange={handleChange}
          >
            <option value="">Select</option>
            <option>Male</option>
            <option>Female</option>
          </select>

          <label>Address</label>
          <input
            name="address"
            value={profile.address}
            onChange={handleChange}
          />

          <label>Capture Image</label>

          <video ref={videoRef} autoPlay className="camera"></video>

          <button
            type="button"
            className="camera-btn"
            onClick={startCamera}
          >
            Start Camera
          </button>

          <button
            type="button"
            className="camera-btn"
            onClick={captureImage}
          >
            Capture Image
          </button>

          <canvas ref={canvasRef} style={{ display: "none" }}></canvas>

          {profile.image && (
            <img
              src={profile.image}
              alt="preview"
              className="preview-img"
            />
          )}

          <button className="profile-btn" type="submit">
            Save Profile
          </button>

        </form>

      </div>

    </div>
  );
}

export default CreateProfile;