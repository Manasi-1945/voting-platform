import json
from web3 import Web3
from pydantic import BaseModel
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware

import shutil
from deepface import DeepFace
from pymongo import MongoClient
import random
from datetime import datetime, timezone
import os

app = FastAPI()

# ---------------- BLOCKCHAIN ----------------
DEFAULT_PROVIDER_URI = "http://127.0.0.1:7545"
w3 = Web3(Web3.HTTPProvider(DEFAULT_PROVIDER_URI))

contract = None

try:
    if w3.is_connected():
        print("✅ Blockchain connected")
        w3.eth.default_account = w3.eth.accounts[0]

        with open("artifacts/contracts/Voting.sol/Voting.json") as f:
            contract_json = json.load(f)

        contract = w3.eth.contract(
            address="0xa0f2619d740EF296FA93fb31382a7AfAebbB241b",
            abi=contract_json["abi"]
        )

    else:
        print("⚠️ Blockchain not connected")
        w3 = None

except Exception as e:
    print("⚠️ Blockchain error:", e)
    w3 = None


# ---------------- CORS ----------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------- DATABASE ----------------
client = MongoClient("mongodb://localhost:27017/")
db = client["voting_system"]

users = db["users"]
votes = db["votes"]
ballot_db = db["ballot"]
admin_db = db["admin"]

# ---------------- OTP STORE ----------------
otp_store = {}

# ---------------- FACE ----------------
def get_embedding(path):
    emb = DeepFace.represent(img_path=path, model_name="Facenet")
    return emb[0]["embedding"]


# ---------------- SIGNUP ----------------


@app.post("/signup/")
async def signup(
    name: str = Form(...),
    age: int = Form(...),
    phone: str = Form(...),
    password: str = Form(...),
    ward: str = Form(...),
    file: UploadFile = File(...)
):
    voter_id = generate_voter_id()

    path = f"{voter_id}.jpg"

    with open(path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    embedding = get_embedding(path)

    users.insert_one({
        "voter_id": voter_id,
        "name": name,
        "age": age,
        "phone": phone,
        "password": password,
        "ward": ward,
        "embedding": embedding,
        "has_voted": False
    })

    return {
        "success": True,
        "voter_id": voter_id
    }

# ---------------- LOGIN ----------------
class LoginModel(BaseModel):
    voter_id: str
    password: str


@app.post("/login/")
def login(data: LoginModel):

    user = users.find_one({"voter_id": data.voter_id})

    if not user:
        return {"success": False, "message": "User not found"}

    if user["password"] != data.password:
        return {"success": False, "message": "Wrong password"}

    return {
        "success": True,
        "voter_id": data.voter_id,
        "ward": user["ward"]
    }
# ---------------- FACE VERIFY ----------------

@app.post("/verify-face/")
async def verify_face(voter_id: str = Form(...), file: UploadFile = File(...)):

    path = f"verify_{voter_id}.jpg"

    with open(path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    user = users.find_one({"voter_id": voter_id})

    if not user:
        return {"success": False, "error": "User not found"}

    stored_path = f"{voter_id}.jpg"

    try:
        result = DeepFace.verify(
            img1_path=stored_path,
            img2_path=path,
            model_name="Facenet",
            enforce_detection=False
        )

        print("Verification:", result)

        if result["verified"]:
            otp = str(random.randint(100000, 999999))
            otp_store[voter_id] = otp

            os.remove(path)

            return {
                "success": True,
                "otp_required": True,
                "otp": otp
            }

        else:
            os.remove(path)
            return {
                "success": False,
                "message": "Face not matched"
            }

    except Exception as e:
        os.remove(path)
        return {"success": False, "error": str(e)}


# ---------------- OTP VERIFY ----------------
class OTPModel(BaseModel):
    voter_id: str
    otp: str


@app.post("/verify-otp/")
def verify_otp(data: OTPModel):
    return {
        "allow_vote": otp_store.get(data.voter_id) == data.otp
    }





# ---------------- VOTE ----------------
class VoteModel(BaseModel):
    voter_id: str
    candidate: int

@app.post("/vote/")
def vote(data: VoteModel):

    voter_id = data.voter_id

    if not voter_id:
        return {"success": False, "message": "No voter_id"}

    try:
        # 🔥 get current ballot
        ballot = ballot_db.find_one()

        if not ballot:
            return {"success": False, "message": "No election"}

        ballot_id = str(ballot["_id"])

        # 🔒 CHECK DOUBLE VOTE (VERY IMPORTANT)
        existing_vote = votes.find_one({
            "voter_id": voter_id,
            "ballot_id": ballot_id
        })

        if existing_vote:
            return {"success": False, "message": "Already voted"}

        # 🔗 blockchain (your existing code)
        if w3 and contract:
            tx_hash = contract.functions.vote(data.candidate).transact()
            w3.eth.wait_for_transaction_receipt(tx_hash)

        # ✅ SAVE VOTE
        votes.insert_one({
            "ballot_id": ballot_id,
            "voter_id": voter_id,
            "candidate": data.candidate
        })

        return {"success": True}

    except Exception as e:
        print("Error:", e)
        return {"success": False, "message": str(e)}

        

        


# ---------------- BALLOT ----------------
class BallotModel(BaseModel):
    electionType: str
    ward: str   # ✅ important
    totalVoters: int
    electionStartTime: datetime
    electionEndTime: datetime
    candidates: list


@app.post("/admin/save-ballot/")
def save_ballot(data: BallotModel):
    ballot_db.delete_many({})
    ballot_db.insert_one(data.dict())
    return {"success": True}


@app.get("/ballot/{voter_id}")
def get_ballot(voter_id: str):

    user = users.find_one({"voter_id": voter_id})

    if not user:
        return {}

    ballot = ballot_db.find_one({
        "ward": user["ward"]
    }, {"_id": 0})

    return ballot if ballot else {}


# ---------------- RESULTS ----------------
@app.get("/results/")
def get_results():

    ballot = ballot_db.find_one({}, {"_id": 1, "candidates": 1})

    if not ballot:
        return {}

    ballot_id = str(ballot["_id"])
    result = {}

    for i, c in enumerate(ballot["candidates"]):
        name = c.get("name", f"Candidate {i}")
        count = votes.count_documents({
            "ballot_id": ballot_id,
            "candidate": i
        })
        result[name] = count

    return result


# ---------------- USERS ----------------
@app.get("/users/")
def get_users():
    return list(users.find({}, {
        "_id": 0,
        "name": 1,
        "voter_id": 1,
        "password": 1,
        "ward": 1,
        "has_voted": 1
    }))

class AdminModel(BaseModel):
    email: str
    password: str


@app.post("/admin/register/")
def admin_register(data: AdminModel):

    existing = admin_db.find_one({"email": data.email})

    if existing:
        return {"success": False, "message": "Admin already exists"}

    admin_db.insert_one({
        "email": data.email,
        "password": data.password
    })

    return {"success": True}

@app.post("/admin/login/")
def admin_login(data: AdminModel):

    admin = admin_db.find_one({"email": data.email})

    if not admin:
        return {"success": False, "message": "Admin not found"}

    if admin["password"] != data.password:
        return {"success": False, "message": "Wrong password"}

    return {"success": True}



import random
import string

def generate_voter_id():
    while True:
        unique_part = ''.join(random.choices(
            string.ascii_uppercase + string.digits, k=6
        ))
        voter_id = f"VOT-{unique_part}"

        # ✅ ensure uniqueness in DB
        if not users.find_one({"voter_id": voter_id}):
            return voter_id
        
@app.get("/ballot/")
def get_ballot_admin():
    ballot = ballot_db.find_one({}, {"_id": 0})
    return ballot if ballot else {}