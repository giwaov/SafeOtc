// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {Test, console} from "forge-std/Test.sol";
import {Escrow} from "../src/Escrow.sol";
import {IEscrow} from "../src/interfaces/IEscrow.sol";

contract EscrowTest is Test {
    Escrow public escrow;
    
    address public seller = makeAddr("seller");
    address public buyer = makeAddr("buyer");
    address public randomUser = makeAddr("randomUser");
    
    uint256 public constant TRADE_PRICE = 1 ether;
    string public constant TRADE_TITLE = "100 USDC OTC";
    string public constant TRADE_DESCRIPTION = "Selling 100 USDC for ETH. Fast delivery.";

    function setUp() public {
        escrow = new Escrow();
        
        // Fund test accounts
        vm.deal(seller, 10 ether);
        vm.deal(buyer, 10 ether);
        vm.deal(randomUser, 10 ether);
    }

    // ============ Create Trade Tests ============

    function test_CreateTrade() public {
        vm.prank(seller);
        uint256 tradeId = escrow.createTrade(TRADE_TITLE, TRADE_DESCRIPTION, TRADE_PRICE);
        
        assertEq(tradeId, 1);
        assertEq(escrow.getTradeCount(), 1);
        
        IEscrow.Trade memory trade = escrow.getTrade(tradeId);
        assertEq(trade.seller, seller);
        assertEq(trade.buyer, address(0));
        assertEq(trade.price, TRADE_PRICE);
        assertEq(trade.title, TRADE_TITLE);
        assertEq(trade.description, TRADE_DESCRIPTION);
        assertEq(uint256(trade.status), uint256(IEscrow.TradeStatus.Open));
    }

    function test_CreateTrade_EmitsEvent() public {
        vm.prank(seller);
        
        vm.expectEmit(true, true, false, true);
        emit IEscrow.TradeCreated(1, seller, TRADE_PRICE, TRADE_TITLE);
        
        escrow.createTrade(TRADE_TITLE, TRADE_DESCRIPTION, TRADE_PRICE);
    }

    function test_CreateTrade_RevertIfZeroPrice() public {
        vm.prank(seller);
        vm.expectRevert(IEscrow.InvalidPrice.selector);
        escrow.createTrade(TRADE_TITLE, TRADE_DESCRIPTION, 0);
    }

    function test_CreateMultipleTrades() public {
        vm.startPrank(seller);
        uint256 trade1 = escrow.createTrade("Trade 1", "Desc 1", 1 ether);
        uint256 trade2 = escrow.createTrade("Trade 2", "Desc 2", 2 ether);
        uint256 trade3 = escrow.createTrade("Trade 3", "Desc 3", 3 ether);
        vm.stopPrank();
        
        assertEq(trade1, 1);
        assertEq(trade2, 2);
        assertEq(trade3, 3);
        assertEq(escrow.getTradeCount(), 3);
    }

    // ============ Fund Trade Tests ============

    function test_FundTrade() public {
        vm.prank(seller);
        uint256 tradeId = escrow.createTrade(TRADE_TITLE, TRADE_DESCRIPTION, TRADE_PRICE);
        
        vm.prank(buyer);
        escrow.fundTrade{value: TRADE_PRICE}(tradeId);
        
        IEscrow.Trade memory trade = escrow.getTrade(tradeId);
        assertEq(trade.buyer, buyer);
        assertEq(uint256(trade.status), uint256(IEscrow.TradeStatus.Funded));
        assertEq(address(escrow).balance, TRADE_PRICE);
    }

    function test_FundTrade_EmitsEvent() public {
        vm.prank(seller);
        uint256 tradeId = escrow.createTrade(TRADE_TITLE, TRADE_DESCRIPTION, TRADE_PRICE);
        
        vm.prank(buyer);
        
        vm.expectEmit(true, true, false, true);
        emit IEscrow.TradeFunded(tradeId, buyer, TRADE_PRICE);
        
        escrow.fundTrade{value: TRADE_PRICE}(tradeId);
    }

    function test_FundTrade_RevertIfIncorrectPayment() public {
        vm.prank(seller);
        uint256 tradeId = escrow.createTrade(TRADE_TITLE, TRADE_DESCRIPTION, TRADE_PRICE);
        
        vm.prank(buyer);
        vm.expectRevert(IEscrow.IncorrectPayment.selector);
        escrow.fundTrade{value: 0.5 ether}(tradeId);
    }

    function test_FundTrade_RevertIfAlreadyFunded() public {
        vm.prank(seller);
        uint256 tradeId = escrow.createTrade(TRADE_TITLE, TRADE_DESCRIPTION, TRADE_PRICE);
        
        vm.prank(buyer);
        escrow.fundTrade{value: TRADE_PRICE}(tradeId);
        
        vm.prank(randomUser);
        vm.expectRevert(IEscrow.InvalidStatus.selector);
        escrow.fundTrade{value: TRADE_PRICE}(tradeId);
    }

    function test_FundTrade_RevertIfTradeNotFound() public {
        vm.prank(buyer);
        vm.expectRevert(IEscrow.TradeNotFound.selector);
        escrow.fundTrade{value: TRADE_PRICE}(999);
    }

    // ============ Confirm Delivery Tests ============

    function test_ConfirmDelivery() public {
        // Setup: Create and fund trade
        vm.prank(seller);
        uint256 tradeId = escrow.createTrade(TRADE_TITLE, TRADE_DESCRIPTION, TRADE_PRICE);
        
        vm.prank(buyer);
        escrow.fundTrade{value: TRADE_PRICE}(tradeId);
        
        uint256 sellerBalanceBefore = seller.balance;
        
        // Confirm delivery
        vm.prank(buyer);
        escrow.confirmDelivery(tradeId);
        
        IEscrow.Trade memory trade = escrow.getTrade(tradeId);
        assertEq(uint256(trade.status), uint256(IEscrow.TradeStatus.Completed));
        assertEq(seller.balance, sellerBalanceBefore + TRADE_PRICE);
        assertEq(address(escrow).balance, 0);
    }

    function test_ConfirmDelivery_EmitsEvent() public {
        vm.prank(seller);
        uint256 tradeId = escrow.createTrade(TRADE_TITLE, TRADE_DESCRIPTION, TRADE_PRICE);
        
        vm.prank(buyer);
        escrow.fundTrade{value: TRADE_PRICE}(tradeId);
        
        vm.prank(buyer);
        
        vm.expectEmit(true, true, true, true);
        emit IEscrow.TradeCompleted(tradeId, seller, buyer);
        
        escrow.confirmDelivery(tradeId);
    }

    function test_ConfirmDelivery_RevertIfNotBuyer() public {
        vm.prank(seller);
        uint256 tradeId = escrow.createTrade(TRADE_TITLE, TRADE_DESCRIPTION, TRADE_PRICE);
        
        vm.prank(buyer);
        escrow.fundTrade{value: TRADE_PRICE}(tradeId);
        
        vm.prank(randomUser);
        vm.expectRevert(IEscrow.NotBuyer.selector);
        escrow.confirmDelivery(tradeId);
    }

    function test_ConfirmDelivery_RevertIfNotFunded() public {
        vm.prank(seller);
        uint256 tradeId = escrow.createTrade(TRADE_TITLE, TRADE_DESCRIPTION, TRADE_PRICE);
        
        vm.prank(buyer);
        vm.expectRevert(IEscrow.NotBuyer.selector);
        escrow.confirmDelivery(tradeId);
    }

    // ============ Dispute Tests ============

    function test_Dispute() public {
        vm.prank(seller);
        uint256 tradeId = escrow.createTrade(TRADE_TITLE, TRADE_DESCRIPTION, TRADE_PRICE);
        
        vm.prank(buyer);
        escrow.fundTrade{value: TRADE_PRICE}(tradeId);
        
        vm.prank(buyer);
        escrow.dispute(tradeId);
        
        IEscrow.Trade memory trade = escrow.getTrade(tradeId);
        assertEq(uint256(trade.status), uint256(IEscrow.TradeStatus.Disputed));
        assertGt(trade.disputeDeadline, block.timestamp);
    }

    function test_Dispute_RevertIfNotBuyer() public {
        vm.prank(seller);
        uint256 tradeId = escrow.createTrade(TRADE_TITLE, TRADE_DESCRIPTION, TRADE_PRICE);
        
        vm.prank(buyer);
        escrow.fundTrade{value: TRADE_PRICE}(tradeId);
        
        vm.prank(randomUser);
        vm.expectRevert(IEscrow.NotBuyer.selector);
        escrow.dispute(tradeId);
    }

    function test_Dispute_RevertIfNotFunded() public {
        vm.prank(seller);
        uint256 tradeId = escrow.createTrade(TRADE_TITLE, TRADE_DESCRIPTION, TRADE_PRICE);
        
        vm.prank(buyer);
        vm.expectRevert(IEscrow.NotBuyer.selector);
        escrow.dispute(tradeId);
    }

    // ============ Claim Refund Tests ============

    function test_ClaimRefund() public {
        vm.prank(seller);
        uint256 tradeId = escrow.createTrade(TRADE_TITLE, TRADE_DESCRIPTION, TRADE_PRICE);
        
        vm.prank(buyer);
        escrow.fundTrade{value: TRADE_PRICE}(tradeId);
        
        vm.prank(buyer);
        escrow.dispute(tradeId);
        
        // Fast forward past dispute period
        vm.warp(block.timestamp + 8 days);
        
        uint256 buyerBalanceBefore = buyer.balance;
        
        vm.prank(buyer);
        escrow.claimRefund(tradeId);
        
        IEscrow.Trade memory trade = escrow.getTrade(tradeId);
        assertEq(uint256(trade.status), uint256(IEscrow.TradeStatus.Refunded));
        assertEq(buyer.balance, buyerBalanceBefore + TRADE_PRICE);
    }

    function test_ClaimRefund_RevertIfDisputeNotExpired() public {
        vm.prank(seller);
        uint256 tradeId = escrow.createTrade(TRADE_TITLE, TRADE_DESCRIPTION, TRADE_PRICE);
        
        vm.prank(buyer);
        escrow.fundTrade{value: TRADE_PRICE}(tradeId);
        
        vm.prank(buyer);
        escrow.dispute(tradeId);
        
        // Only 3 days passed
        vm.warp(block.timestamp + 3 days);
        
        vm.prank(buyer);
        vm.expectRevert(IEscrow.DisputeNotExpired.selector);
        escrow.claimRefund(tradeId);
    }

    // ============ Cancel Trade Tests ============

    function test_CancelTrade() public {
        vm.prank(seller);
        uint256 tradeId = escrow.createTrade(TRADE_TITLE, TRADE_DESCRIPTION, TRADE_PRICE);
        
        vm.prank(seller);
        escrow.cancelTrade(tradeId);
        
        IEscrow.Trade memory trade = escrow.getTrade(tradeId);
        assertEq(uint256(trade.status), uint256(IEscrow.TradeStatus.Cancelled));
    }

    function test_CancelTrade_RevertIfNotSeller() public {
        vm.prank(seller);
        uint256 tradeId = escrow.createTrade(TRADE_TITLE, TRADE_DESCRIPTION, TRADE_PRICE);
        
        vm.prank(randomUser);
        vm.expectRevert(IEscrow.NotSeller.selector);
        escrow.cancelTrade(tradeId);
    }

    function test_CancelTrade_RevertIfAlreadyFunded() public {
        vm.prank(seller);
        uint256 tradeId = escrow.createTrade(TRADE_TITLE, TRADE_DESCRIPTION, TRADE_PRICE);
        
        vm.prank(buyer);
        escrow.fundTrade{value: TRADE_PRICE}(tradeId);
        
        vm.prank(seller);
        vm.expectRevert(IEscrow.InvalidStatus.selector);
        escrow.cancelTrade(tradeId);
    }

    // ============ Confirm After Dispute Tests ============

    function test_ConfirmDelivery_AfterDispute() public {
        vm.prank(seller);
        uint256 tradeId = escrow.createTrade(TRADE_TITLE, TRADE_DESCRIPTION, TRADE_PRICE);
        
        vm.prank(buyer);
        escrow.fundTrade{value: TRADE_PRICE}(tradeId);
        
        vm.prank(buyer);
        escrow.dispute(tradeId);
        
        // Buyer can still confirm if seller delivers during dispute period
        uint256 sellerBalanceBefore = seller.balance;
        
        vm.prank(buyer);
        escrow.confirmDelivery(tradeId);
        
        assertEq(seller.balance, sellerBalanceBefore + TRADE_PRICE);
    }

    // ============ View Function Tests ============

    function test_GetSellerTrades() public {
        vm.startPrank(seller);
        escrow.createTrade("Trade 1", "Desc", 1 ether);
        escrow.createTrade("Trade 2", "Desc", 2 ether);
        vm.stopPrank();
        
        uint256[] memory trades = escrow.getSellerTrades(seller);
        assertEq(trades.length, 2);
        assertEq(trades[0], 1);
        assertEq(trades[1], 2);
    }

    function test_GetBuyerTrades() public {
        vm.prank(seller);
        uint256 tradeId = escrow.createTrade(TRADE_TITLE, TRADE_DESCRIPTION, TRADE_PRICE);
        
        vm.prank(buyer);
        escrow.fundTrade{value: TRADE_PRICE}(tradeId);
        
        uint256[] memory trades = escrow.getBuyerTrades(buyer);
        assertEq(trades.length, 1);
        assertEq(trades[0], 1);
    }

    function test_GetOpenTrades() public {
        vm.startPrank(seller);
        escrow.createTrade("Trade 1", "Desc", 1 ether);
        escrow.createTrade("Trade 2", "Desc", 2 ether);
        escrow.createTrade("Trade 3", "Desc", 3 ether);
        vm.stopPrank();
        
        // Fund trade 2
        vm.prank(buyer);
        escrow.fundTrade{value: 2 ether}(2);
        
        IEscrow.Trade[] memory openTrades = escrow.getOpenTrades(0, 10);
        assertEq(openTrades.length, 2);
        assertEq(openTrades[0].id, 1);
        assertEq(openTrades[1].id, 3);
    }

    function test_GetTrades_Batch() public {
        vm.startPrank(seller);
        escrow.createTrade("Trade 1", "Desc", 1 ether);
        escrow.createTrade("Trade 2", "Desc", 2 ether);
        escrow.createTrade("Trade 3", "Desc", 3 ether);
        vm.stopPrank();
        
        uint256[] memory ids = new uint256[](2);
        ids[0] = 1;
        ids[1] = 3;
        
        IEscrow.Trade[] memory trades = escrow.getTrades(ids);
        assertEq(trades.length, 2);
        assertEq(trades[0].price, 1 ether);
        assertEq(trades[1].price, 3 ether);
    }
}
