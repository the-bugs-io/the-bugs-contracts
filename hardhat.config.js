require("@nomicfoundation/hardhat-toolbox");
require('@openzeppelin/hardhat-upgrades');
require('dotenv').config();
const helpers = require("@nomicfoundation/hardhat-network-helpers");

const MNEMONIC = process.env.MNEMONIC;
const PRIVATE_KEY = process.env.PRIVATE_KEY;
const ACCOUNTS = MNEMONIC ? { "mnemonic": MNEMONIC } : [PRIVATE_KEY];

task("deploy-test", "Deploys TheBugs contracts for testing")
  .setAction(async (taskArgs) => {
    await hre.run('compile');

    const msgSender = (await hre.ethers.getSigners())[0].address;

    const TheBugs = await ethers.getContractFactory("TheBugs");
    const theBugs = await upgrades.deployProxy(TheBugs, ["ipfs://bafybeibru5j7ysvfiiqx3w7onnedhhkcggy4sq2tfdi27qlzjp7mfpf7pq"]);
    await theBugs.waitForDeployment();
    const theBugsAddress = await theBugs.getAddress();

    console.log("TheBugs deployed to: ", theBugsAddress);

    const BugMinter = await ethers.getContractFactory("BugMinter");
    const bugMinter = await upgrades.deployProxy(BugMinter, [theBugsAddress, msgSender]);
    await bugMinter.waitForDeployment();
    const bugMinterAddress = await bugMinter.getAddress();

    console.log("BugMinter deployed to: ", bugMinterAddress);

    const MINTER_ROLE = hre.ethers.id("MINTER_ROLE");
    const grantTx = await theBugs.grantRole(MINTER_ROLE, bugMinterAddress);
    await grantTx.wait();

    console.log("MINTER_ROLE granted to BugMinter");
  });

task("set-all-data", "Catches a bug for you")
  .addParam("theBugs", "The address of the bugs contract")
  .setAction(async (taskArgs) => {
    const theBugsAddress = taskArgs.theBugs;
    const TheBugs = await ethers.getContractFactory("TheBugs");
    const theBugs = TheBugs.attach(theBugsAddress);

    // const setTx0 = await theBugs.setSpeciesData(
    //   0,
    //   {
    //     name: "Coperpillar",
    //     description: "Figths crime",
    //     baseStats: {
    //       intelligence: 3,
    //       nimbleness: 2,
    //       strength: 6,
    //       endurance: 4,
    //       charisma: 5,
    //       talent: 5
    //     }
    //   }
    // );
    // await setTx0.wait();

    // const setTx1 = await theBugs.setSpeciesData(
    //   1,
    //   {
    //     name: "Waspassin",
    //     description: "Eliminates targets",
    //     baseStats: {
    //       intelligence: 6,
    //       nimbleness: 4,
    //       strength: 4,
    //       endurance: 4,
    //       charisma: 2,
    //       talent: 5
    //     }
    //   }
    // );
    // await setTx1.wait();

    // const setTx2 = await theBugs.setSpeciesData(
    //   2,
    //   {
    //     name: "Fiddle Cricket",
    //     description: "Plays violin",
    //     baseStats: {
    //       intelligence: 5,
    //       nimbleness: 3,
    //       strength: 2,
    //       endurance: 2,
    //       charisma: 6,
    //       talent: 7
    //     }
    //   }
    // );
    // await setTx2.wait();

    // const setTx3 = await theBugs.setSpeciesData(
    //   3,
    //   {
    //     name: "Soldant",
    //     description: "Protects his anthill",
    //     image: "ipfs://Qme6BUz9m8MpP1tuyrTYsPN2yx8wjauQfMfh68MeG2H9c4"
    //   }
    // );
    // await setTx3.wait();

    const setTx4 = await theBugs.setSpeciesData(
      4,
      {
        name: "Maffhopper",
        description: "Does shady business",
        baseStats: {
          intelligence: 7,
          nimbleness: 3,
          strength: 3,
          endurance: 3,
          charisma: 7,
          talent: 2
        }
      }
    );
    await setTx4.wait();

    // const setTx5 = await theBugs.setSpeciesData(
    //   5,
    //   {
    //     name: "Thiefsquito",
    //     description: "Changes items owner",
    //     image: "ipfs://QmNhM2x2RrcP3ohXfVbj2jtrcqpaJ3P3naDcXJ3KhSnCap"
    //   }
    // );
    // await setTx5.wait();

    // const setTx6 = await theBugs.setSpeciesData(
    //   6,
    //   {
    //     name: "Pharab",
    //     description: "The Bug of Egypt",
    //     image: "ipfs://QmbbJLyQaUNmpSTpzYtv8G7jx1k1vZJjrE3Kbiy3ovkKSn"
    //   }
    // );
    // await setTx6.wait();

    const setTx7 = await theBugs.setSpeciesData(
      2,
      {
        name: "Discofly",
        description: "Shakes his disco ball",
        baseStats: {
          intelligence: 2,
          nimbleness: 4,
          strength: 2,
          endurance: 4,
          charisma: 7,
          talent: 6
        }
      }
    );
    await setTx7.wait();

    const setTx8 = await theBugs.setSpeciesData(
      3,
      {
        name: "Lady Bug",
        description: "Do not confuse with ladybug",
        baseStats: {
          intelligence: 3,
          nimbleness: 6,
          strength: 3,
          endurance: 3,
          charisma: 7,
          talent: 3
        }
      }
    );
    await setTx8.wait();

    const setTx9 = await theBugs.setSpeciesData(
      1,
      {
        name: "Doctor Bug",
        description: "Conducts evil experiments",
        baseStats: {
          intelligence: 9,
          nimbleness: 5,
          strength: 2,
          endurance: 2,
          charisma: 3,
          talent: 4
        }
      }
    );
    await setTx9.wait();

    const setTx10 = await theBugs.setSpeciesData(
      0,
      {
        name: "Rastabug",
        description: "Has red eyes for some reason",
        baseStats: {
          intelligence: 3,
          nimbleness: 3,
          strength: 4,
          endurance: 3,
          charisma: 6,
          talent: 6
        }
      }
    );
    await setTx10.wait();

    // const setTx11 = await theBugs.setSpeciesData(
    //   11,
    //   {
    //     name: "Mothalhead",
    //     description: "Has impressive vocals",
    //     image: "ipfs://QmaGyeAkVKPTXaRnc4pow6rDPcJ1X9kD916qunfgB5Lgqc"
    //   }
    // );
    // await setTx11.wait();

    console.log("All data has been set");
  });

task("get-uri", "Fetches bug URI")
  .addParam("theBugs", "The address of the bugs contract")
  .addParam("bugId", "The address of the bugs contract")
  .setAction(async (taskArgs) => {
    const theBugsAddress = taskArgs.theBugs;
    const bugId = taskArgs.bugId;

    const TheBugs = await ethers.getContractFactory("TheBugs");
    const theBugs = TheBugs.attach(theBugsAddress);

    const uri = await theBugs.tokenURI(bugId);
    
    console.log(uri);
  });

task("catch-full", "Catches a bug for you")
  .addParam("bugMinter", "The address of the bug minter contract")
  .addOptionalParam("premium", "Set to true to catch a premium bug")
  .setAction(async (taskArgs) => {
    // hardhat only, not how you obtrain user address usually
    const userAddress = (await ethers.getSigners())[0].address;

    const bugMinterAddress = taskArgs.bugMinter;
    const BugMinter = await ethers.getContractFactory("BugMinter");
    const bugMinter = BugMinter.attach(bugMinterAddress);

    const theBugsAddress = await bugMinter.theBugs();
    const TheBugs = await ethers.getContractFactory("TheBugs");
    const theBugs = TheBugs.attach(theBugsAddress);

    // calculate seconds before next catch is available
    const secondsBeforeNextCatch =
      await bugMinter.lastFreeCatchTimestamps(userAddress) +
      await bugMinter.CATCH_TIMEOUT() -
      ( BigInt(Date.now()) / 1000n )

    // check if the catch is available for the wallet
    if (secondsBeforeNextCatch > 0) {
      console.log("Next catch is available in ", secondsBeforeNextCatch, " seconds");
      return
    }

    // check if the user have funds for transaction fee
    const userBalance = await ethers.provider.getBalance(userAddress); // hardhat only, not how you obtrain provider usually
    if (userBalance == 0) {
      console.log("No funds for fees");
    }

    // create catch initiated listener
    let catchInitiated;
    const catchInitiatedFilter = bugMinter.filters.CatchInitiated(userAddress, null, null);
    bugMinter.once(catchInitiatedFilter, (eventPayload) => {
      catchInitiated = true;
    });

    // initiate catch
    if (taskArgs.premium == "true") {
      console.log("Initiating premium catch");

      const initTx = await bugMinter.initiatePremiumCatch({value: ethers.parseEther("0.001")});
      await initTx.wait();
    } else {
      console.log("Initiating free catch");

      const initTx = await bugMinter.initiateFreeCatch();
      await initTx.wait();
    }

    console.log("Catch initiate transaction sent");

    // wait for it to be confirmed on the blockchain
    while (catchInitiated == null) {
      await sleep(100);
    }

    console.log("Catch initiated");

    // wait until catched bug ID is available
    let bugId;
    while (bugId == null) {
      try {
        bugId = await bugMinter.getCatchInProgressTokenId(userAddress);
      } catch (e) {
        await sleep(100);
      }
    }

    console.log("You are catching bug #", bugId);

    // get bug's metadata
    let bugMetadataURI = await theBugs.tokenURI(bugId); // the URI will be "data:application/json;base64," data
    console.log("Metadata URI - ", bugMetadataURI);

    // create bug minted listener
    let catchComleted;
    const mintBugToUserFilter = theBugs.filters.Transfer(ethers.ZeroAddress, userAddress, bugId);
    theBugs.once(mintBugToUserFilter, (eventPayload) => {
      catchComleted = true;
    });
    
    // complete catch
    const inputBugName = "Buggy" // use user input
    const completeTx = await bugMinter.completeCatch(inputBugName);
    await completeTx.wait();

    console.log("Complete catch transaction sent");

    // wait for it to be confirmed on the blockchain
    while (catchComleted == null) {
      await sleep(100);
    }

    console.log("Catch completed");
    console.log("You catched bug #", bugId);

    // get bug's metadata
    bugMetadataURI = await theBugs.tokenURI(bugId); // the URI will be "data:application/json;base64," data
    console.log("Metadata URI - ", bugMetadataURI);
  });

task("upgrade", "Upgrades given contract")
  .addParam("name", "The name of the contract to upgrade")
  .addParam("address", "The address of the contract you want to upgrade")
  .addOptionalParam("grantRole", "Set to true to grant UPGRADER_ROLE to a caller")
  .setAction(async (taskArgs) => {
    await hre.run('compile');

    const callerAddress = (await ethers.getSigners())[0].address;

    const Contract = await ethers.getContractFactory(taskArgs.name);
    const contract = Contract.attach(taskArgs.address);

    if (taskArgs.grantRole == "true") {
      const UPGRADER_ROLE = hre.ethers.id("UPGRADER_ROLE");
      const grantTx = await contract.grantRole(UPGRADER_ROLE, callerAddress);
      await grantTx.wait();

      console.log("UPGRADER_ROLE granted to caller");
    }

    await upgrades.upgradeProxy(taskArgs.address, Contract, {kind: 'uups'});

    console.log(taskArgs.name, " has been upgraded!");
  });

task("get-bug-uri", "Gets bug's URI")
  .addParam("theBugs", "The address of the Bugs contract")
  .addParam("id", "The ID of the bug")
  .setAction(async (taskArgs) => {
    const theBugsAddress = taskArgs.theBugs;
    const TheBugs = await ethers.getContractFactory("TheBugs");
    const theBugs = TheBugs.attach(theBugsAddress);

    const bugId = taskArgs.id;
    bugMetadataURI = await theBugs.tokenURI(bugId); // the URI will be "data:application/json;base64," data
    console.log("Metadata URI - ", bugMetadataURI);
  });

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  networks: {
    amoy: {
      url: process.env.MUMBAI_URL || "https://rpc-amoy.polygon.technology",
      accounts: ACCOUNTS
    },
    sepolia: {
      url: process.env.SEPOLIA_URL || "https://ethereum-sepolia-rpc.publicnode.com",
      accounts: ACCOUNTS
    },
  },
  solidity: {
    version: "0.8.28",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      }
    }
  },
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY,
  },
};
