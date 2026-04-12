import { HardhatUserConfig } from "hardhat/config";

export default {
  solidity: "0.8.20",
  networks: {
    ganache: {
      url: "http://127.0.0.1:8545",
      accounts: [
        "0xcf8f44d8b25ab1aedacc8272309a5df063c007f4f6ffc5983f58b67c61b7d2af"
      ]
    }
  }
} as HardhatUserConfig;