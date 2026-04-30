
# 🗳️ Online Voting System

### Secure | Transparent | Tamper-Resistant Elections

---

## 🌟 Project Overview

Traditional voting systems often face challenges like **lack of transparency**, **manual errors**, and **security risks**.

The **Online Voting System** is a web-based platform that enables **secure, fast, and transparent elections** using modern web technologies and optional blockchain integration.

This system is designed to:

* ✅ Ensure fair and tamper-proof voting
* ✅ Prevent double voting
* ✅ Provide real-time election status
* ✅ Simplify election management for admins

🌍 *A step towards digital democracy.*

---

## 🏗️ How It Works

1. 👨‍💼 Admin creates an election
2. 🧑‍💻 User logs in using Voter ID
3. 🗳️ User votes during active election
4. 🔐 System validates and stores vote securely
5. 📊 Results are displayed after election ends

✨ Simple, secure, and efficient!

---

## 🛠️ Tech Stack

### Frontend

* React.js
* React Router
* CSS (Modern UI)

### Backend

* FastAPI (Python)
* MongoDB
* Pydantic

### Blockchain 

* Ganache
* MetaMask

---

## ✨ Features at a Glance

* 🔹 Admin panel to manage elections
* 🔹 Secure voter login using Voter ID
* 🔹 One vote per user per election
* 🔹 Live election status (Upcoming / Live / Completed)
* 🔹 Real-time result calculation
* 🔹 Optional blockchain vote storage

---

## 📂 Project Structure

```bash id="x9h3b1"
VOTING-PLATFORM/
│
├── voting-platform/
│   ├── backend/           # FastAPI backend
│   ├── node_modules/
│   ├── public/            # React public files
│   ├── src/               # React source code
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   └── README.md
│
├── artifacts/             # Blockchain compiled files
├── Voting.sol             # Smart contract
```

---

## 🔐 Security Mechanism

* Each vote is stored with:

  ```
  voter_id + ballot_id
  ```
* Backend checks if vote already exists
* If exists → ❌ Vote rejected
* MongoDB enforces unique constraint

✅ Ensures **no double voting**

---

## ⚙️ Setup Instructions

### 📌 Prerequisites

* Node.js
* Python (3.8+)
* MongoDB

---

### 1️⃣ Clone Repository

```bash id="8r4l2q"
git clone https://github.com/your-username/voting-platform.git
cd voting-platform
```

---

### 2️⃣ Backend Setup

```bash id="1s8k9m"
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

Backend runs at:
👉 [http://127.0.0.1:8000](http://127.0.0.1:8000)

---

### 3️⃣ Frontend Setup

```bash id="5k2n7c"
cd frontend
npm install
npm start
```

Frontend runs at:
👉 [http://localhost:3000](http://localhost:3000)

---

## 🌐 API Endpoints

| Method | Endpoint                              | Description         |
| ------ | ------------------------------------- | ------------------- |
| GET    | `/ballot/`                            | Get all elections   |
| GET    | `/ballot/{voter_id}`                  | Get ballot for user |
| POST   | `/vote/`                              | Submit vote         |
| GET    | `/results/`                           | Get results         |
| GET    | `/check-voted/{voter_id}/{ballot_id}` | Check voting status |

---

## 📊 Election Status Logic

* 🟡 Upcoming → Before start time
* 🟢 Live → During election
* 🔴 Completed → After end time

---

## 🧪 Example Workflow

* Admin creates election
* User logs in
* User votes once
* System stores vote securely
* Results displayed after completion

---

## 🧠 Future Improvements

* 🔐 OTP-based authentication
* 🧍 Face recognition login
* 📊 Live voting charts
* 📱 Mobile app version
* 🗳️ Multi-election support

---

## 👩‍💻 Author

**Swarda Naik**

---

## 📸 Screenshots

*Add screenshots in `/assets` folder*

```bash id="2l7k9d"
![Voting Page](assets/voting.png)
```

---

## ⭐ GitHub Tips

* Keep commits clean
* Use `.env` for sensitive data
* Add deployment link (if hosted)

---

## 📜 License

This project is for **educational purposes only**.

---

### 🔥 Want to level this up?

I can also:

* Add **GitHub badges**
* Make **resume description**
* Prepare **viva explanation (important)**
* Help you **deploy project**

Just say 👍
