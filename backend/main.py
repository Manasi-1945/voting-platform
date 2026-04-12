from importlib.resources import path

from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import shutil
import numpy as np
from deepface import DeepFace
from pymongo import MongoClient
import random
from datetime import datetime
import os
from blockchain.connect import contract, w3


app = FastAPI()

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
            print("OTP:", otp)

            os.remove(path)

            return {
                "otp_required": True,
                "message": "Face matched"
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
        w3.eth.default_account = w3.eth.accounts[0]   # 🔥 IMPORTANT

        tx = contract.functions.vote(data.candidate).transact()
        receipt = w3.eth.wait_for_transaction_receipt(tx)

        print("TX:", receipt.transactionHash.hex())

        votes.insert_one({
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