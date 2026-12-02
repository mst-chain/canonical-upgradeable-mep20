const truffleAssert = require('truffle-assertions');

const MEP20TokenImplementation = artifacts.require("MEP20TokenImplementation");
// const MEP20UpgradeableProxy = artifacts.require("MEP20UpgradeableProxy");
const MEP20TokenFactory = artifacts.require("MEP20TokenFactory");
const MEP20TokenImplementationV1 = artifacts.require("MEP20TokenImplementationV1");
const ApproveAndCallFallBackTest = artifacts.require("ApproveAndCallFallBackTest");

const Web3 = require('web3');
const web3 = new Web3(new Web3.providers.HttpProvider('http://localhost:8545'));

const fs = require('fs');

let mep20TokenAddress;

contract('Upgradeable MEP20 token', (accounts) => {
    it('Create Token', async () => {
        const MEP20TokenFactoryInstance = await MEP20TokenFactory.deployed();
        mep20FactoryOwner = accounts[0];
        mep20Owner = accounts[1];
        proxyAdmin = accounts[0];

        const tx = await MEP20TokenFactoryInstance.createMEP20Token("ABC Token", "ABC", 18, web3.utils.toBN(1e18), true, mep20Owner, proxyAdmin, {from: mep20FactoryOwner});
        truffleAssert.eventEmitted(tx, "TokenCreated",(ev) => {
            mep20TokenAddress = ev.token;
            return true;
        });

    });
    it('Test mep20 query methods', async () => {
        const jsonFile = "test/abi/IMEP20.json";
        const abi= JSON.parse(fs.readFileSync(jsonFile));

        mep20Owner = accounts[1];

        const mep20 = new web3.eth.Contract(abi, mep20TokenAddress);

        const name = await mep20.methods.name().call({from: mep20Owner});
        assert.equal(name, "ABC Token", "wrong token name");

        const symbol = await mep20.methods.symbol().call({from: mep20Owner});
        assert.equal(symbol, "ABC", "wrong token symbol");

        const decimals = await mep20.methods.decimals().call({from: mep20Owner});
        assert.equal(decimals, 18, "wrong token decimals");

        const totalSupply = await mep20.methods.totalSupply().call({from: mep20Owner});
        assert.equal(totalSupply, web3.utils.toBN(1e18), "wrong totalSupply");

        const mep20OwnerBalance = await mep20.methods.balanceOf(mep20Owner).call({from: mep20Owner});
        assert.equal(mep20OwnerBalance, web3.utils.toBN(1e18), "wrong balance");

        const owner = await mep20.methods.getOwner().call({from: mep20Owner});
        assert.equal(owner, mep20Owner, "wrong owner");
    });

    it('Test mep20 transaction methods', async () => {
        const jsonFile = "test/abi/IMEP20.json";
        const abi= JSON.parse(fs.readFileSync(jsonFile));

        mep20Owner = accounts[1];

        const mep20 = new web3.eth.Contract(abi, mep20TokenAddress);

        const balanceOld = await mep20.methods.balanceOf(accounts[2]).call({from: mep20Owner});
        assert.equal(balanceOld, web3.utils.toBN(0), "wrong balance");

        await mep20.methods.transfer(accounts[2], web3.utils.toBN(1e17)).send({from: mep20Owner});

        const balanceNew = await mep20.methods.balanceOf(accounts[2]).call({from: mep20Owner});
        assert.equal(balanceNew, web3.utils.toBN(1e17), "wrong balance");

        await mep20.methods.approve(accounts[3], web3.utils.toBN(1e17)).send({from: mep20Owner});

        let allowance = await mep20.methods.allowance(mep20Owner, accounts[3]).call({from: accounts[3]});
        assert.equal(allowance, web3.utils.toBN(1e17), "wrong allowance");

        await mep20.methods.transferFrom(mep20Owner, accounts[4], web3.utils.toBN(1e17)).send({from: accounts[3]});

        allowance = await mep20.methods.allowance(mep20Owner, accounts[3]).call({from: accounts[3]});
        assert.equal(allowance, web3.utils.toBN(0), "wrong allowance");
        const balance = await mep20.methods.balanceOf(accounts[4]).call({from: accounts[4]});
        assert.equal(balance, web3.utils.toBN(1e17), "wrong balance");
    });

    it('Test mint and burn', async () => {
        const jsonFile = "test/abi/MEP20Implementation.json";
        const abi= JSON.parse(fs.readFileSync(jsonFile));

        mep20Owner = accounts[1];

        const mep20 = new web3.eth.Contract(abi, mep20TokenAddress);

        let totalSupply = await mep20.methods.totalSupply().call({from: mep20Owner});
        assert.equal(totalSupply, web3.utils.toBN(1e18), "wrong totalSupply");

        await mep20.methods.mint(web3.utils.toBN(9e18)).send({from: mep20Owner});

        totalSupply = await mep20.methods.totalSupply().call({from: mep20Owner});
        assert.equal(totalSupply, web3.utils.toBN(10e18), "wrong totalSupply");

        await mep20.methods.transfer(accounts[5], web3.utils.toBN(2e18)).send({from: mep20Owner});
        await mep20.methods.burn(web3.utils.toBN(2e18)).send({from: accounts[5]});

        totalSupply = await mep20.methods.totalSupply().call({from: accounts[5]});
        assert.equal(totalSupply, web3.utils.toBN(8e18), "wrong totalSupply");
    });
    it('Test ApproveAndCallFallBack', async () => {
        proxyAdmin = accounts[0];
        mep20Owner = accounts[1];

        let jsonFile = "test/abi/UpgradeProxy.json";
        let abi= JSON.parse(fs.readFileSync(jsonFile));

        const mep20Proxy = new web3.eth.Contract(abi, mep20TokenAddress);
        await mep20Proxy.methods.upgradeTo(MEP20TokenImplementationV1.address).send({from: proxyAdmin});

        jsonFile = "test/abi/MEP20ImplementationV1.json";
        abi= JSON.parse(fs.readFileSync(jsonFile));

        const mep20 = new web3.eth.Contract(abi, mep20TokenAddress);

        await mep20.methods.approveAndCall(ApproveAndCallFallBackTest.address, web3.utils.toBN(1e18),web3.utils.hexToBytes("0x")).send({from: mep20Owner});
    });
});
