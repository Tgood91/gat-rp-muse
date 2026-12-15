// SPDX-License-Identifier: MIT
// UNAUDITED SKETCH — testnet only until professional audit (Tanaz's rule).
// No canonical contract existed; voucher schema invented to match
// server/src/pay/voucher.ts. Every field is up for veto.
pragma solidity ^0.8.26;

interface IERC20 { function transfer(address to, uint256 amount) external returns (bool); }

contract WorldPaymentGateway {
    struct JobPayoutVoucher {
        address player;
        string jobId;
        string shiftId;
        uint256 amount;   // token smallest unit
        address token;
        uint256 nonce;
        uint256 deadline; // unix seconds
    }

    address public immutable signer; // dedicated server signer, never main wallet
    bytes32 public immutable domainSeparator;
    mapping(address => mapping(uint256 => bool)) public usedNonces;
    mapping(bytes32 => bool) public claimedShifts; // keccak256(shiftId)

    bytes32 private constant VOUCHER_TYPEHASH = keccak256(
        "JobPayoutVoucher(address player,string jobId,string shiftId,uint256 amount,address token,uint256 nonce,uint256 deadline)"
    );

    event JobPayoutClaimed(address indexed player, string jobId, string shiftId, uint256 amount, address token);

    constructor(address signer_) {
        signer = signer_;
        domainSeparator = keccak256(abi.encode(
            keccak256("EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)"),
            keccak256(bytes("WorldPaymentGateway")), keccak256(bytes("1")),
            block.chainid, address(this)
        ));
    }

    function claimJobPayout(JobPayoutVoucher calldata v, bytes calldata signature) external {
        require(block.timestamp <= v.deadline, "voucher expired");
        require(!usedNonces[v.player][v.nonce], "nonce used");
        bytes32 shiftKey = keccak256(bytes(v.shiftId));
        require(!claimedShifts[shiftKey], "shift claimed");
        bytes32 structHash = keccak256(abi.encode(
            VOUCHER_TYPEHASH, v.player, keccak256(bytes(v.jobId)), shiftKey,
            v.amount, v.token, v.nonce, v.deadline
        ));
        bytes32 digest = keccak256(abi.encodePacked("\x19\x01", domainSeparator, structHash));
        require(_recover(digest, signature) == signer, "bad signature");
        usedNonces[v.player][v.nonce] = true;
        claimedShifts[shiftKey] = true;
        require(IERC20(v.token).transfer(v.player, v.amount), "transfer failed");
        emit JobPayoutClaimed(v.player, v.jobId, v.shiftId, v.amount, v.token);
    }

    function _recover(bytes32 digest, bytes calldata sig) internal pure returns (address) {
        require(sig.length == 65, "bad sig length");
        bytes32 r; bytes32 s; uint8 v;
        assembly { r := calldataload(sig.offset) s := calldataload(add(sig.offset, 32)) v := byte(0, calldataload(add(sig.offset, 64))) }
        require(uint256(s) <= 0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0, "bad s");
        address recovered = ecrecover(digest, v, r, s);
        require(recovered != address(0), "bad signature");
        return recovered;
    }
}
