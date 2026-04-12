const BASE_URL = "http://127.0.0.1:8000";

// 🔥 Common Response Handler
const handleResponse = async (res) => {
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Server error");
  }
  return data;
};

// 🧾 SIGNUP
export const signupAPI = async (formData) => {
  const res = await fetch(`${BASE_URL}/signup/`, {
    method: "POST",
    body: formData
  });
  return handleResponse(res);
};

// 🔑 LOGIN
export const loginAPI = async (data) => {
  const res = await fetch(`${BASE_URL}/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return handleResponse(res);
};

// 👨‍💼 ADMIN REGISTER ✅ ADD THIS
export const adminRegisterAPI = async (data) => {
  const res = await fetch(`${BASE_URL}/admin/register/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return handleResponse(res);
};

// 👨‍💼 ADMIN LOGIN ✅ ADD THIS
export const adminLoginAPI = async (data) => {
  const res = await fetch(`${BASE_URL}/admin/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return handleResponse(res);
};

// 👤 CREATE PROFILE ✅ ADD THIS
export const profileAPI = async (data) => {
  const res = await fetch(`${BASE_URL}/profile/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return handleResponse(res);
};

// 🤖 FACE VERIFY
export const verifyFaceAPI = async (formData) => {
  const res = await fetch(`${BASE_URL}/verify-face/`, {
    method: "POST",
    body: formData
  });
  return handleResponse(res);
};

// 🔐 OTP VERIFY
export const verifyOTPAPI = async (data) => {
  const res = await fetch(`${BASE_URL}/verify-otp/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return handleResponse(res);
};

// 🗳️ VOTE
export const voteAPI = async (data) => {
  const res = await fetch(`${BASE_URL}/vote/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return handleResponse(res);
};