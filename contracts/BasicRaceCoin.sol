// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.4;

import "@openzeppelin/contracts/utils/Arrays.sol";
import "@openzeppelin/contracts/utils/Comparators.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "./TheBugs.sol";

contract BasicRace is
    Initializable
{
    using Arrays for uint[];

    enum RaceType {
        DAY,
        NIGHT,
        DESERT
    }

    struct SelectedBug {
        address contractAddress;
        uint tokenId;
    }

    modifier onlyRaceMaster {
        require(msg.sender == raceMaster, "Race: only race master");
        _;
    }

    uint constant MAX_PLAYER_COUNT = 5;
    uint constant REWARD_1ST_PLACE = 5500;
    uint constant REWARD_2ND_PLACE = 3500;
    uint constant REWARD_3RD_PLACE = 1000;
    uint private constant PRECISION = 10000;

    address public immutable raceMaster;

    RaceType public raceType;
    uint public betAmount;
    uint public startBlock;

    address[] public players;
    // player => bug
    mapping(address => SelectedBug) selectedBugs;
    mapping(address => bool) public claimed;

    uint8[MAX_PLAYER_COUNT] results; // index is index in players array, the value is resulting place

    constructor(address raceMaster_) {
        raceMaster = raceMaster_;

        _disableInitializers();
    }

    function initialize(
        RaceType raceType_,
        uint startBlock_,
        address firstPlayer
    ) initializer external payable {
        require(startBlock_ > block.number);

        raceType = raceType_;
        betAmount = msg.value;
        startBlock = startBlock_;

        players.push(firstPlayer);
    }

    function addPlayer(address player) external payable onlyRaceMaster {
        require(msg.value == betAmount);
        require(players.length < MAX_PLAYER_COUNT);

        players.push(player);
    }

    function selectBug(address contractAddress, uint tokenId) external {
        require(block.number < startBlock, "Race: too late");
        _findIndex(msg.sender, players); // reverts if not a registered player
        require(TheBugs(contractAddress).ownerOf(tokenId) == msg.sender, "Race: not bug owner");

        selectedBugs[msg.sender] = SelectedBug(contractAddress, tokenId);
    }

    function claimReward() external {
        require(!claimed[msg.sender], "Race: already claimed");

        if (results[0] == 0) {
            results = _calculateResults();
        }

        uint playerCount = getPlayerCount();
        uint playerIndex = _findIndex(msg.sender, players);
        uint place = results[playerIndex];

        uint rewardPercentage;
        if (playerCount == 1) { // return all the money to a single player
            rewardPercentage = PRECISION;
        } else {
            if (place == 1) {
                rewardPercentage = REWARD_1ST_PLACE;
                if (playerCount == 2) { // give reward percentage of the 3rd place to the 1st
                    rewardPercentage += REWARD_3RD_PLACE;
                }
            } else if (place == 2) {
                rewardPercentage = REWARD_2ND_PLACE;
            } else if (place == 3) {
                rewardPercentage = REWARD_3RD_PLACE;
            }
        }

        uint totalBet = betAmount * playerCount;
        uint rewardAmount = totalBet * rewardPercentage / PRECISION;

        claimed[msg.sender] = true;
        payable(msg.sender).transfer(rewardAmount);
    }

    function saveResults() external {
        if (results[0] == 0) {
            results = _calculateResults();
        } else {
            revert("Race: results already saved");
        }
    }

    function getResults() public view returns (uint8[MAX_PLAYER_COUNT] memory) {
        if (results[0] == 0) {
            return _calculateResults();
        } else {
            return results;
        }
    }

    function getPlayerCount() public view returns (uint) {
        return players.length;
    }

    function getAllPlayers() public view returns (address[] memory) {
        return players;
    }

    function getPlayerIndex(address player) public view returns (uint) {
        for (uint i = 0; i < players.length; i++) {
            if (players[i] == player) {
                return i;
            }
        }
        
        revert("Race: player not found");
    }

    function calculateBugPower(address contractAddress, uint tokenId) public view returns (uint) {
        if (contractAddress == address(0)) {
            return 1;
        }

        uint mainStat;
        uint secondaryStatsSum;
        TheBugs.Stats memory stats = TheBugs(contractAddress).getBugStats(tokenId);

        if (raceType == RaceType.DAY) {
            mainStat = stats.nimbleness;
            secondaryStatsSum = stats.endurance + stats.talent;
        } else if (raceType == RaceType.NIGHT) {
            mainStat = stats.charisma;
            secondaryStatsSum = stats.intelligence + stats.nimbleness;
        } else if (raceType == RaceType.DESERT) {
            mainStat = stats.endurance;
            secondaryStatsSum = stats.strength + stats.nimbleness;
        }

        return mainStat * 2 + secondaryStatsSum;
    }

    function calculateBugPerformance(address contractAddress, uint tokenId, bytes32 startBlockHash) public view returns (uint) {
        uint power = calculateBugPower(contractAddress, tokenId);
        uint luck = uint(keccak256(abi.encodePacked(
            startBlockHash, contractAddress, tokenId
        ))) % PRECISION;

        return power * PRECISION + (power * 2 * luck); // average result is 2x power * precision, extremes are 1x and 3x
    }

    function _calculateResults() private view returns (uint8[MAX_PLAYER_COUNT] memory calculatedResults) {
        uint playerCount = getPlayerCount();

        if (playerCount == 1) {
            return [1, 0, 0, 0, 0];
        }

        bytes32 startBlockHash = _getStartBlockHash();

        uint[] memory performance = new uint[](playerCount);
        for (uint player = 0; player < playerCount; player++) {
            address playerAddress = players[player];

            performance[player] = calculateBugPerformance(
                selectedBugs[playerAddress].contractAddress,
                selectedBugs[playerAddress].tokenId,
                startBlockHash
            );
        }
        uint[] memory performanceSorted = new uint[](playerCount);
        for (uint i = 0; i < playerCount; i++) {
            performanceSorted[i] = performance[i];
        }
        performanceSorted.sort(Comparators.gt); // sort in decreasing order

        for (uint place = 0; place < playerCount; place++) {
            uint playerIndex = _findIndex(performanceSorted[place], performance);
            calculatedResults[playerIndex] = uint8(place + 1);
        }
    }

    function _getStartBlockHash() private view returns(bytes32) {
        bytes32 startBlockHash = blockhash(startBlock);
        if (startBlockHash == bytes32(0)) {
            revert("Race: blockhash not found");
        } else {
            return startBlockHash;
        }
    }

    function _findIndex(uint value, uint[] memory array) private pure returns (uint) {
        for (uint i = 0; i < array.length; i++) {
            if (array[i] == value) {
                return i;
            }
        }

        revert("Race: index not found");
    }

    function _findIndex(address value, address[] storage array) private view returns (uint) {
        for (uint i = 0; i < array.length; i++) {
            if (array[i] == value) {
                return i;
            }
        }

        revert("Race: index not found");
    }
}