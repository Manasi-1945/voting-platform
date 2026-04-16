from importlib.resources import path
import json
from web3 import Web3

from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import shutil
import numpy as np
from deepface import DeepFace
from pymongo import MongoClient
import random
from datetime import datetime, timezone
import os

app = FastAPI()
DEFAULT_PROVIDER_URI = "http://127.0.0.1:7545"
provider_uri = os.getenv("WEB3_PROVIDER_URI", DEFAULT_PROVIDER_URI)
w3 = Web3(Web3.HTTPProvider(provider_uri))

# Try to connect to blockchain, but don't fail if it's not available
try:
    if w3.is_connected():
        print(f"✅ Connected to blockchain at {provider_uri}")
        w3.eth.default_account = w3.eth.accounts[0]
    else:
        print(f"⚠️  Blockchain not connected at {provider_uri}. Some features may not work.")
        w3 = None
except Exception as e:
    print(f"⚠️  Failed to connect to blockchain: {e}. Some features may not work.")
    w3 = None

# Load contract if blockchain is available
contract = None
if w3:
    try:
        with open("artifacts/contracts/Voting.sol/Voting.json") as f:
            contract_json = json.load(f)
        abi = contract_json["abi"]
        contract_address = "0xa0f2619d740EF296FA93fb31382a7AfAebbB241b"
        contract = w3.eth.contract(address=contract_address, abi=abi)
        print("✅ Contract loaded successfully")
    except Exception as e:
        print(f"⚠️  Failed to load contract: {e}")
else:
    print("⚠️  Skipping contract loading due to no blockchain connection")



# ---- CORS ----
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---- DB ----
client = MongoClient("mongodb://localhost:27017/")
db = client["voting_system"]
users = db["users"]
votes = db["votes"]
ballot_db = db["ballot"]
admin_db = db["admin"]

# ---- OTP ----
otp_store = {}

# ---- FACE (FINAL CLEAN VERSION) ----
def get_embedding(path):
    
    
    emb = DeepFace.represent(img_path=path, model_name="Facenet")
    return emb[0]["embedding"]


# ---------------- SIGNUP ----------------
@app.post("/signup/")
async def signup(
    user_id: str = Form(...),
    password: str = Form(...), 
    name:str=Form(None),# ✅ ADD THIS
    file: UploadFile = File(...)
):
    path = f"{user_id}.jpg"

    with open(path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    embedding = get_embedding(path)

    users.insert_one({
        "user_id": user_id,
        "name":name,
        "password": password,   # ✅ STORE PASSWORD
        "embedding": embedding,
        "has_voted": False
    })

   

    return {"message": "Registered"}

# ---------------- LOGIN ----------------
class LoginModel(BaseModel):
    user_id: str
    password: str

@app.post("/login/")
def login(data: LoginModel):
    user = users.find_one({"user_id": data.user_id})

    if not user:
        return {"success": False, "message": "User not registered"}

    if user["password"] != data.password:   # ✅ ADD THIS
        return {"success": False, "message": "Wrong password"}

    return {"success": True}

# ---------------- FACE VERIFY ----------------

@app.post("/verify-face/")
async def verify_face(user_id: str = Form(...), file: UploadFile = File(...)):

    path = f"verify_{user_id}.jpg"

    # save uploaded image
    with open(path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    user = users.find_one({"user_id": user_id})

    if not user:
        return {"error": "User not found"}

    # 👉 load stored image path
    stored_path = f"{user_id}.jpg"

    try:
        result = DeepFace.verify(
            img1_path=stored_path,
    img2_path=path,
    model_name="Facenet",
    distance_metric="cosine",
    enforce_detection=False
        )

        print("Verification result:", result)

        if result["verified"]:
            otp = str(random.randint(100000, 999999))
            otp_store[user_id] = otp
            print("OTP:", otp)  # For development/debugging

            os.remove(path)

            return {
                "otp_required": True,
                "otp": otp,  # ✅ Return OTP for development
                "message": "Face matched - Check the OTP displayed below"
            }

        else:
            os.remove(path)

            return {
                "otp_required": False,
                "message": "Face not matched"
            }

    except Exception as e:
        os.remove(path)
        return {"error": str(e)}


# ---------------- OTP ----------------
class OTPModel(BaseModel):
    user_id: str
    otp: str

@app.post("/verify-otp/")
def verify(data: OTPModel):
    return {"allow_vote": otp_store.get(data.user_id) == data.otp}


# ---------------- VOTE ----------------

from pydantic import BaseModel

class VoteModel(BaseModel):
    user_id: str
    candidate: int
@app.post("/vote/")
def vote(data: VoteModel):
    try:
        if not w3 or not contract:
            return {"success": False, "message": "Blockchain not available"}

        w3.eth.default_account = w3.eth.accounts[0]   # 🔥 IMPORTANT

        tx_hash = contract.functions.vote(data.candidate).transact()
        receipt = w3.eth.wait_for_transaction_receipt(tx_hash)

        print("TX:", receipt.transactionHash.hex())

        # Get current ballot ID
        ballot = ballot_db.find_one({}, {"_id": 1})
        ballot_id = str(ballot["_id"]) if ballot else "unknown"

        votes.insert_one({
            "ballot_id": ballot_id,  # 🔥 Store ballot reference
            "user_id": data.user_id,
            "candidate": data.candidate
        })

        return {
            "success": True,
            "tx_hash": receipt.transactionHash.hex()
        }

    except Exception as e:
        print(e)
        return {"success": False}
        
        

       
       
    

# ---------------- SAVE BALLOT ----------------
class BallotModel(BaseModel):
    electionType: str
    ward: str
    totalVoters: int
    electionStartTime: datetime
    electionEndTime: datetime
    candidates: list

@app.post("/admin/save-ballot/")
def save_ballot(data: BallotModel):
    ballot_db.delete_many({})
    ballot_db.insert_one(data.dict())
    return {"message": "Ballot saved"}


# ---------------- GET BALLOT ----------------
@app.get("/ballot/")
def get_ballot():
    ballot = ballot_db.find_one({}, {"_id": 0})
    return ballot if ballot else {}


# ---------------- ADMIN RESULTS ----------------
@app.get("/admin/results/")
def admin_results():
    result = {}

    for v in votes.find():
        c = v["candidate"]
        result[c] = result.get(c, 0) + 1

    return result


# ---------------- ADMIN REGISTER ----------------
class AdminModel(BaseModel):
    name: str
    email: str
    password: str

@app.post("/admin/register/")
def admin_register(data: AdminModel):
    existing = admin_db.find_one({"email": data.email})

    if existing:
        return {"success": False, "message": "Admin already exists"}

    admin_db.insert_one(data.dict())
    return {"success": True}


# ---------------- ADMIN LOGIN ----------------
class AdminLoginModel(BaseModel):
    email: str
    password: str

@app.post("/admin/login/")
def admin_login(data: AdminLoginModel):
    admin = admin_db.find_one({"email": data.email})

    if not admin:
        return {"success": False, "message": "Admin not found"}

    if admin["password"] != data.password:
        return {"success": False, "message": "Wrong password"}

    return {"success": True}


# ---------------- PROFILE ----------------
class ProfileModel(BaseModel):
    user_id: str
    name: str
    ward: str
    age: int
    gender: str
    address: str

@app.post("/profile/")
def save_profile(data: ProfileModel):
    users.update_one({"user_id": data.user_id}, {"$set": data.dict()})
    return {"success": True}


@app.put("/profile/")
def update_profile(data: ProfileModel):
    users.update_one({"user_id": data.user_id}, {"$set": data.dict()})
    return {"success": True}

# ---------------- Vote ----------------
@app.get("/results/")
def get_results():
    """Get voting results for CURRENT ballot only"""
    try:
        ballot = ballot_db.find_one({}, {"_id": 1, "electionStartTime": 1, "electionEndTime": 1, "candidates": 1})
        if not ballot:
            return {}

        election_start = ballot.get("electionStartTime")
        election_end = ballot.get("electionEndTime")
        now = datetime.now(timezone.utc) if (election_end and election_end.tzinfo) else datetime.now()

        if election_start and now < election_start:
            return {"message": "Voting has not started yet"}
        if election_end and now < election_end:
            return {"message": "Voting is still in progress"}

        ballot_id = str(ballot["_id"])
        
        if not ballot or not ballot.get("candidates"):
            return {}
        
        candidates = ballot["candidates"]
        result = {}
        
        # Count votes by candidate INDEX for THIS BALLOT ONLY
        for i, candidate_obj in enumerate(candidates):
            # Get candidate name from the ballot
            candidate_name = candidate_obj.get("name", f"Candidate {i}")
            
            # Count votes for THIS ballot and this candidate
            count = votes.count_documents({"ballot_id": ballot_id, "candidate": i})
            result[candidate_name] = count
            
            print(f"Ballot {ballot_id} - Candidate '{candidate_name}' (index {i}): {count} votes")
        
        print(f"Final results for ballot {ballot_id}:", result)
        return result
    except Exception as e:
        print(f"Error getting results: {e}")
        return {}