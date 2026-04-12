import { useEffect, useRef, useState } from "react";
import "./userRegister.css";
import { updateProfileAPI } from "../api";
import { useNavigate } from "react-router-dom";

function UserUpdateProfile() {

  const navigate = useNavigate();

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [image, setImage] = useState(null);

  const [profile, setProfile] = useState({
    name: "",
    ward: "",
    address: "",
    gender: "",
    age: ""
  });

  // 🎥 Start camera
  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: true })
      .then(stream => {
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

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    });
  };

  // 🔥 UPDATE PROFILE
  const handleSubmit = async (e) => {
    e.preventDefault();

    const email = localStorage.getItem("loggedUser");

    try {

      await updateProfileAPI({
        user_id: email,
        name: profile.name,
        ward: profile.ward,
        age: Number(profile.age),
        gender: profile.gender,
        address: profile.address
      });

      alert("✅ Profile updated successfully");

      navigate("/user-home");

    } catch (err) {
      alert("❌ Update failed");
      console.error(err);
    }
  };

  return (
    <div className="ur-container">

      <h2>Update Profile</h2>

      <form onSubmit={handleSubmit}>

        <input
          type="text"
          name="name"
          placeholder="Full Name"
          onChange={handleChange}
        />

        <input
          type="text"
          name="ward"
          placeholder="Ward Number"
          onChange={handleChange}
        />

        <input
          type="number"
          name="age"
          placeholder="Age"
          onChange={handleChange}
        />

        <input
          type="text"
          name="gender"
          placeholder="Gender"
          onChange={handleChange}
        />

        <input
          type="text"
          name="address"
          placeholder="Address"
          onChange={handleChange}
        />

        {/* 📸 Camera */}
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

        <button type="submit">
          Update Profile
        </button>

      </form>

    </div>
  );
}

export default UserUpdateProfile;