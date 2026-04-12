import { JsonRpcProvider, Wallet } from "ethers";
import fs from "fs";

const provider = new JsonRpcProvider("http://127.0.0.1:8545");

const privateKey = "0xcf8f44d8b25ab1aedacc8272309a5df063c007f4f6ffc5983f58b67c61b7d2af";
const wallet = new Wallet(privateKey, provider);

async function main() {
  const artifact = JSON.parse(
    fs.readFileSync("./artifacts/contracts/Voting.sol/Voting.json")
  );

  const factory = new ethers.ContractFactory(
    artifact.abi,
    artifact.bytecode,
    wallet
  );

  const contract = await factory.deploy();
  await contract.waitForDeployment();

  console.log("Contract deployed at:", await contract.getAddress());
}

main();