pragma solidity ^0.8.0;

contract Voting {

    mapping(uint => uint) public votes;

    function vote(uint candidateIndex) public {
        votes[candidateIndex]++;   // 🔥 THIS LINE IS KEY
    }

    function getVotes(uint candidateIndex) public view returns (uint) {
        return votes[candidateIndex];
    }
}