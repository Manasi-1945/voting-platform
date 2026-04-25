import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { signupAPI } from "../api";

function Register() {

  const navigate = useNavigate();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [image, setImage] = useState(null);
  const [form, setForm] = useState({
    name: "",
    age: "",
    phone: "",
    ward: "",
    password: ""
  });

  const handleChange = (e) => {
    setForm({...form, [e.target.name]: e.target.value});
  };

  const startCamera = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    videoRef.current.srcObject = stream;
  };

  const captureImage = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || !video.srcObject) {
      return alert("Please start the camera first before capturing.");
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    canvas.getContext("2d").drawImage(video, 0, 0);

    setImage(canvas.toDataURL("image/png"));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!image) return alert("Capture face");

    const blob = await fetch(image).then(r => r.blob());

    const formData = new FormData();
    Object.entries(form).forEach(([k,v]) => formData.append(k,v));
    formData.append("file", blob);

    const data = await signupAPI(formData);

    alert("Voter ID: " + data.voter_id);

    navigate("/login");
  };

  return (
    <div>
      <h2>Register</h2>

      <form onSubmit={handleSubmit}>
        <input name="name" placeholder="Name" onChange={handleChange}/>
        <input name="age" placeholder="Age" onChange={handleChange}/>
        <input name="phone" placeholder="Phone" onChange={handleChange}/>
        <input name="ward" placeholder="Ward" onChange={handleChange}/>
        <input name="password" type="password" placeholder="Password" onChange={handleChange}/>

        <video ref={videoRef} autoPlay></video>
        <button type="button" onClick={startCamera}>Start Camera</button>
        <button type="button" onClick={captureImage}>Capture</button>

        <canvas ref={canvasRef} style={{display:"none"}}></canvas>

        <button type="submit">Register</button>
      </form>
    </div>
  );
}

export default Register;