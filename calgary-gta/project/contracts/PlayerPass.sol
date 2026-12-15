// SPDX-License-Identifier: MIT
// ⚠️ UNAUDITED SKETCH — TESTNET ONLY (Base Sepolia 84532).
// Calgary GTA player pass: ERC-721, soulbound-ish (no transfers), one per
// wallet. Identity anchor for payouts/attestations. Production version needs
// metadata, revocation policy, and audit (Phase 4) — all up for veto.
pragma solidity ^0.8.26;

contract PlayerPass {
    string public constant name = "Calgary GTA Player Pass";
    string public constant symbol = "CGPASS";
    address public owner;
    uint256 public nextId = 1;
    mapping(uint256 => address) public ownerOf;
    mapping(address => uint256) public passOf; // wallet -> tokenId, 0 = none
    mapping(uint256 => string) public handleOf; // tokenId -> in-game handle

    event PassMinted(address indexed player, uint256 indexed tokenId, string handle);
    event Transfer(address indexed from, address indexed to, uint256 indexed tokenId);

    constructor() { owner = msg.sender; }

    /// Self-mint, one per wallet. Handle uniqueness is enforced off-chain (server).
    function mint(string calldata handle) external returns (uint256 tokenId) {
        require(passOf[msg.sender] == 0, "already has pass");
        require(bytes(handle).length > 0 && bytes(handle).length <= 32, "bad handle");
        tokenId = nextId++;
        ownerOf[tokenId] = msg.sender;
        passOf[msg.sender] = tokenId;
        handleOf[tokenId] = handle;
        emit Transfer(address(0), msg.sender, tokenId);
        emit PassMinted(msg.sender, tokenId, handle);
    }

    function balanceOf(address player) external view returns (uint256) {
        return passOf[player] == 0 ? 0 : 1;
    }

    // Soulbound: transfers/approvals revert. (Not full ERC-721; sketch only.)
    function transferFrom(address, address, uint256) external pure { revert("soulbound"); }
    function approve(address, uint256) external pure { revert("soulbound"); }

    function supportsInterface(bytes4 id) external pure returns (bool) {
        return id == 0x80ac58cd || id == 0x01ffc9a7; // ERC721, ERC165 (partial sketch)
    }
}
