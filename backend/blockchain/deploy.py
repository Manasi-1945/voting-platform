from web3 import Web3
import json
import os

DEFAULT_PROVIDER_URI = "http://127.0.0.1:8545"
provider_uri = os.getenv("WEB3_PROVIDER_URI", DEFAULT_PROVIDER_URI)
w3 = Web3(Web3.HTTPProvider(provider_uri))
if not w3.is_connected():
    raise RuntimeError(
        f"Failed to connect to blockchain node at {provider_uri}. "
        "Start Ganache/Hardhat on that port or set WEB3_PROVIDER_URI."
    )

w3.eth.default_account = w3.eth.accounts[0]

with open("artifacts/contracts/Voting.sol/Voting.json") as f:
    contract_json = json.load(f)
abi = contract_json["abi"]
bytecode = contract_json["bytecode"]

contract=w3.eth.contract(abi=abi,bytecode=bytecode)
print("deploying contract....")
candidates=["A","B","C"]
tx_hash=contract.constructor(candidates).transact()
receipt=w3.eth.wait_for_transaction_receipt(tx_hash)

print("Contract deployed sucessfully")
print("address:",receipt.contractAddress)
