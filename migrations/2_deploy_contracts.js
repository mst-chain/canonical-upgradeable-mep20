const MEP20TokenImplementation = artifacts.require("MEP20TokenImplementation");
const MEP20TokenImplementationV1 = artifacts.require("MEP20TokenImplementationV1");
const ApproveAndCallFallBackTest = artifacts.require("ApproveAndCallFallBackTest");
const MEP20TokenFactory = artifacts.require("MEP20TokenFactory");

const Web3 = require('web3');
const web3 = new Web3(new Web3.providers.HttpProvider('http://localhost:8545'));

const fs = require('fs');

module.exports = function(deployer, network, accounts) {
  deployer.then(async () => {
    await deployer.deploy(MEP20TokenImplementation);
    await deployer.deploy(MEP20TokenImplementationV1);
    await deployer.deploy(ApproveAndCallFallBackTest);
    await deployer.deploy(MEP20TokenFactory, MEP20TokenImplementation.address);
  });
};
