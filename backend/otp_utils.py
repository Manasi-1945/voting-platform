import random

otp_store = {}

def generate_otp(user_id):
    otp = str(random.randint(100000, 999999))
    otp_store[user_id] = otp
    print("OTP for", user_id, ":", otp)

def verify_otp(user_id, otp):
    return otp_store.get(user_id) == otp