// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {Script, console} from "forge-std/Script.sol";
import {Escrow} from "../src/Escrow.sol";

/// @title Deploy SafeOTC Escrow
/// @notice Deploys the Escrow contract to Base
contract DeploySafeOTC is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        
        vm.startBroadcast(deployerPrivateKey);

        // Deploy Escrow contract
        Escrow escrow = new Escrow();
        
        console.log("===========================================");
        console.log("SafeOTC Escrow deployed to:", address(escrow));
        console.log("===========================================");
        console.log("Network: Base");
        console.log("Deployer:", vm.addr(deployerPrivateKey));
        console.log("===========================================");

        vm.stopBroadcast();
    }
}
