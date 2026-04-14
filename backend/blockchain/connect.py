from web3 import Web3
import json
import os

# Connect to Ganache
w3 = Web3(Web3.HTTPProvider("http://127.0.0.1:8545"))

print("Connected:", w3.is_connected())

# Contract address
contract_address = "0x01CE13b5A5e9308F636c99277438FB58E20E9359"

# Correct path for ABI
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
abi_path = os.path.join(BASE_DIR, "VotingABI.json")

with open(abi_path) as f:
    abi = json.load(f)

# Contract instance
contract = w3.eth.contract(address=contract_address, abi=abi)

# Default account
w3.eth.default_account = w3.eth.accounts[0]

if w3.is_connected():
    w3.eth.default_account = w3.eth.accounts[0]
else:
    print("⚠️ Blockchain not connected")