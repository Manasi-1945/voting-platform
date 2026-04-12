from pymongo import MongoClient

client = MongoClient("mongodb://localhost:27017/")
db = client["voting_system"]

users = db["users"]
votes = db["votes"]