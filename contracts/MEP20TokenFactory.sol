pragma solidity ^0.6.0;

import './MEP20UpgradeableProxy.sol';
import './IProxyInitialize.sol';
import "openzeppelin-solidity/contracts/access/Ownable.sol";

contract MEP20TokenFactory is Ownable{

    address public logicImplement;

    event TokenCreated(address indexed token);

    constructor(address _logicImplement) public {
        logicImplement = _logicImplement;
    }

    function createMEP20Token(string calldata name, string calldata symbol, uint8 decimals, uint256 amount, bool mintable, address mep20Owner, address proxyAdmin) external onlyOwner returns (address) {
        MEP20UpgradeableProxy proxyToken = new MEP20UpgradeableProxy(logicImplement, proxyAdmin, "");

        IProxyInitialize token = IProxyInitialize(address(proxyToken));
        token.initialize(name, symbol, decimals, amount, mintable, mep20Owner);
        emit TokenCreated(address(token));
        return address(token);
    }
}