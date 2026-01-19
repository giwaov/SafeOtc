// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {IEscrow} from "./interfaces/IEscrow.sol";

/// @title SafeOTC Escrow
/// @notice Trustless P2P OTC trading with Ethos reputation integration
/// @dev Simple escrow for ETH payments with dispute resolution
/// @author SafeOTC Team
contract Escrow is IEscrow {
    // ============ State Variables ============

    /// @notice Mapping of trade ID to trade details
    mapping(uint256 => Trade) public trades;

    /// @notice Total number of trades created
    uint256 public tradeCount;

    /// @notice Dispute period duration (7 days)
    uint256 public constant DISPUTE_PERIOD = 7 days;

    /// @notice Mapping of seller address to their trade IDs
    mapping(address => uint256[]) public sellerTrades;

    /// @notice Mapping of buyer address to their trade IDs
    mapping(address => uint256[]) public buyerTrades;

    // ============ Modifiers ============

    modifier tradeExists(uint256 tradeId) {
        if (tradeId == 0 || tradeId > tradeCount) revert TradeNotFound();
        _;
    }

    modifier onlySeller(uint256 tradeId) {
        if (trades[tradeId].seller != msg.sender) revert NotSeller();
        _;
    }

    modifier onlyBuyer(uint256 tradeId) {
        if (trades[tradeId].buyer != msg.sender) revert NotBuyer();
        _;
    }

    // ============ External Functions ============

    /// @inheritdoc IEscrow
    function createTrade(
        string calldata title,
        string calldata description,
        uint256 price
    ) external returns (uint256 tradeId) {
        if (price == 0) revert InvalidPrice();

        tradeCount++;
        tradeId = tradeCount;

        trades[tradeId] = Trade({
            id: tradeId,
            seller: msg.sender,
            buyer: address(0),
            price: price,
            title: title,
            description: description,
            status: TradeStatus.Open,
            createdAt: block.timestamp,
            fundedAt: 0,
            disputeDeadline: 0
        });

        sellerTrades[msg.sender].push(tradeId);

        emit TradeCreated(tradeId, msg.sender, price, title);
    }

    /// @inheritdoc IEscrow
    function fundTrade(uint256 tradeId) 
        external 
        payable 
        tradeExists(tradeId) 
    {
        Trade storage trade = trades[tradeId];
        
        if (trade.status != TradeStatus.Open) revert InvalidStatus();
        if (msg.value != trade.price) revert IncorrectPayment();

        trade.buyer = msg.sender;
        trade.status = TradeStatus.Funded;
        trade.fundedAt = block.timestamp;

        buyerTrades[msg.sender].push(tradeId);

        emit TradeFunded(tradeId, msg.sender, msg.value);
    }

    /// @inheritdoc IEscrow
    function confirmDelivery(uint256 tradeId) 
        external 
        tradeExists(tradeId) 
        onlyBuyer(tradeId) 
    {
        Trade storage trade = trades[tradeId];
        
        if (trade.status != TradeStatus.Funded && trade.status != TradeStatus.Disputed) {
            revert InvalidStatus();
        }

        trade.status = TradeStatus.Completed;

        // Transfer funds to seller
        (bool success, ) = payable(trade.seller).call{value: trade.price}("");
        if (!success) revert TransferFailed();

        emit TradeCompleted(tradeId, trade.seller, trade.buyer);
    }

    /// @inheritdoc IEscrow
    function dispute(uint256 tradeId) 
        external 
        tradeExists(tradeId) 
        onlyBuyer(tradeId) 
    {
        Trade storage trade = trades[tradeId];
        
        if (trade.status != TradeStatus.Funded) revert InvalidStatus();

        trade.status = TradeStatus.Disputed;
        trade.disputeDeadline = block.timestamp + DISPUTE_PERIOD;

        emit TradeDisputed(tradeId, msg.sender, trade.disputeDeadline);
    }

    /// @inheritdoc IEscrow
    function claimRefund(uint256 tradeId) 
        external 
        tradeExists(tradeId) 
        onlyBuyer(tradeId) 
    {
        Trade storage trade = trades[tradeId];
        
        if (trade.status != TradeStatus.Disputed) revert InvalidStatus();
        if (block.timestamp < trade.disputeDeadline) revert DisputeNotExpired();

        trade.status = TradeStatus.Refunded;

        // Refund to buyer
        (bool success, ) = payable(trade.buyer).call{value: trade.price}("");
        if (!success) revert TransferFailed();

        emit TradeRefunded(tradeId, trade.buyer, trade.price);
    }

    /// @inheritdoc IEscrow
    function cancelTrade(uint256 tradeId) 
        external 
        tradeExists(tradeId) 
        onlySeller(tradeId) 
    {
        Trade storage trade = trades[tradeId];
        
        if (trade.status != TradeStatus.Open) revert InvalidStatus();

        trade.status = TradeStatus.Cancelled;

        emit TradeCancelled(tradeId);
    }

    // ============ View Functions ============

    /// @inheritdoc IEscrow
    function getTrade(uint256 tradeId) 
        external 
        view 
        tradeExists(tradeId) 
        returns (Trade memory) 
    {
        return trades[tradeId];
    }

    /// @inheritdoc IEscrow
    function getTradeCount() external view returns (uint256) {
        return tradeCount;
    }

    /// @notice Get all trade IDs for a seller
    /// @param seller The seller address
    /// @return tradeIds Array of trade IDs
    function getSellerTrades(address seller) external view returns (uint256[] memory) {
        return sellerTrades[seller];
    }

    /// @notice Get all trade IDs for a buyer
    /// @param buyer The buyer address
    /// @return tradeIds Array of trade IDs
    function getBuyerTrades(address buyer) external view returns (uint256[] memory) {
        return buyerTrades[buyer];
    }

    /// @notice Get multiple trades at once
    /// @param tradeIds Array of trade IDs to fetch
    /// @return Array of Trade structs
    function getTrades(uint256[] calldata tradeIds) external view returns (Trade[] memory) {
        Trade[] memory result = new Trade[](tradeIds.length);
        for (uint256 i = 0; i < tradeIds.length; i++) {
            if (tradeIds[i] > 0 && tradeIds[i] <= tradeCount) {
                result[i] = trades[tradeIds[i]];
            }
        }
        return result;
    }

    /// @notice Get open trades (paginated)
    /// @param offset Starting index
    /// @param limit Max number of trades to return
    /// @return Array of open Trade structs
    function getOpenTrades(uint256 offset, uint256 limit) external view returns (Trade[] memory) {
        // Count open trades first
        uint256 openCount = 0;
        for (uint256 i = 1; i <= tradeCount; i++) {
            if (trades[i].status == TradeStatus.Open) {
                openCount++;
            }
        }

        // Apply pagination
        if (offset >= openCount) {
            return new Trade[](0);
        }

        uint256 resultSize = limit;
        if (offset + limit > openCount) {
            resultSize = openCount - offset;
        }

        Trade[] memory result = new Trade[](resultSize);
        uint256 found = 0;
        uint256 added = 0;

        for (uint256 i = 1; i <= tradeCount && added < resultSize; i++) {
            if (trades[i].status == TradeStatus.Open) {
                if (found >= offset) {
                    result[added] = trades[i];
                    added++;
                }
                found++;
            }
        }

        return result;
    }
}
