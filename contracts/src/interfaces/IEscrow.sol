// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

/// @title IEscrow - Interface for SafeOTC Escrow
/// @notice Defines the escrow contract for P2P OTC trades
interface IEscrow {
    // ============ Enums ============

    enum TradeStatus {
        Open,       // Created, waiting for buyer to fund
        Funded,     // Buyer funded, waiting for delivery
        Completed,  // Buyer confirmed, funds released
        Disputed,   // Buyer raised dispute
        Cancelled,  // Seller cancelled (only if not funded)
        Refunded    // Dispute resolved, buyer refunded
    }

    // ============ Structs ============

    struct Trade {
        uint256 id;
        address seller;
        address buyer;
        uint256 price;          // Price in ETH (wei)
        string title;           // Short title
        string description;     // What's being sold
        TradeStatus status;
        uint256 createdAt;
        uint256 fundedAt;
        uint256 disputeDeadline; // Auto-refund after this time if disputed
    }

    // ============ Events ============

    event TradeCreated(
        uint256 indexed tradeId,
        address indexed seller,
        uint256 price,
        string title
    );

    event TradeFunded(
        uint256 indexed tradeId,
        address indexed buyer,
        uint256 amount
    );

    event TradeCompleted(
        uint256 indexed tradeId,
        address indexed seller,
        address indexed buyer
    );

    event TradeDisputed(
        uint256 indexed tradeId,
        address indexed buyer,
        uint256 disputeDeadline
    );

    event TradeCancelled(uint256 indexed tradeId);

    event TradeRefunded(
        uint256 indexed tradeId,
        address indexed buyer,
        uint256 amount
    );

    // ============ Errors ============

    error TradeNotFound();
    error NotSeller();
    error NotBuyer();
    error InvalidPrice();
    error InvalidStatus();
    error IncorrectPayment();
    error DisputeNotExpired();
    error TransferFailed();

    // ============ Functions ============

    /// @notice Create a new trade listing
    /// @param title Short title of the trade
    /// @param description Detailed description of what's being sold
    /// @param price Price in ETH (wei)
    /// @return tradeId The ID of the created trade
    function createTrade(
        string calldata title,
        string calldata description,
        uint256 price
    ) external returns (uint256 tradeId);

    /// @notice Fund a trade as a buyer
    /// @param tradeId The ID of the trade to fund
    function fundTrade(uint256 tradeId) external payable;

    /// @notice Confirm delivery and release funds to seller
    /// @param tradeId The ID of the trade
    function confirmDelivery(uint256 tradeId) external;

    /// @notice Raise a dispute (starts 7-day countdown for refund)
    /// @param tradeId The ID of the trade
    function dispute(uint256 tradeId) external;

    /// @notice Claim refund after dispute deadline passes
    /// @param tradeId The ID of the trade
    function claimRefund(uint256 tradeId) external;

    /// @notice Cancel an unfunded trade (seller only)
    /// @param tradeId The ID of the trade
    function cancelTrade(uint256 tradeId) external;

    /// @notice Get trade details
    /// @param tradeId The ID of the trade
    /// @return trade The trade struct
    function getTrade(uint256 tradeId) external view returns (Trade memory trade);

    /// @notice Get total number of trades
    /// @return count The total trade count
    function getTradeCount() external view returns (uint256 count);
}
