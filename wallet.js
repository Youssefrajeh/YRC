const crypto = require('crypto');
const { Transaction } = require('./blockchain');

class Wallet {
    constructor() {
        const keyPair = crypto.generateKeyPairSync('rsa', {
            modulusLength: 2048,
            publicKeyEncoding: {
                type: 'spki',
                format: 'pem'
            },
            privateKeyEncoding: {
                type: 'pkcs8',
                format: 'pem'
            }
        });

        this.privateKey = keyPair.privateKey;
        this.publicKey = keyPair.publicKey;
        this.address = this.generateAddress();
    }

    generateAddress() {
        const publicKeyHash = crypto.createHash('sha256').update(this.publicKey).digest('hex');
        return publicKeyHash.substring(0, 40); // Truncate to 40 characters for simplicity
    }

    getAddress() {
        return this.address;
    }

    getPublicKey() {
        return this.publicKey;
    }

    getPrivateKey() {
        return this.privateKey;
    }

    signTransaction(transaction) {
        const privateKeyObj = crypto.createPrivateKey({
            key: this.privateKey,
            format: 'pem',
            type: 'pkcs8'
        });

        transaction.signTransaction(privateKeyObj);
    }

    createTransaction(toAddress, amount, blockchain) {
        const balance = blockchain.getBalanceOfAddress(this.address);
        
        if (amount > balance) {
            throw new Error('Insufficient balance');
        }

        const transaction = new Transaction(this.address, toAddress, amount);
        this.signTransaction(transaction);
        
        return transaction;
    }

    getBalance(blockchain) {
        return blockchain.getBalanceOfAddress(this.address);
    }

    // Export wallet data (for backup purposes)
    exportWallet() {
        return {
            address: this.address,
            publicKey: this.publicKey,
            privateKey: this.privateKey
        };
    }

    // Import wallet from backup
    static importWallet(walletData) {
        const wallet = new Wallet();
        wallet.address = walletData.address;
        wallet.publicKey = walletData.publicKey;
        wallet.privateKey = walletData.privateKey;
        return wallet;
    }
}

class WalletManager {
    constructor() {
        this.wallets = new Map();
    }

    createWallet() {
        const wallet = new Wallet();
        this.wallets.set(wallet.getAddress(), wallet);
        return wallet;
    }

    getWallet(address) {
        return this.wallets.get(address);
    }

    getAllWallets() {
        return Array.from(this.wallets.values());
    }

    getWalletAddresses() {
        return Array.from(this.wallets.keys());
    }

    removeWallet(address) {
        return this.wallets.delete(address);
    }

    // Save wallets to file (in a real implementation, this would be encrypted)
    saveWallets() {
        const walletData = {};
        for (const [address, wallet] of this.wallets) {
            walletData[address] = wallet.exportWallet();
        }
        return JSON.stringify(walletData);
    }

    // Load wallets from file
    loadWallets(walletDataString) {
        const walletData = JSON.parse(walletDataString);
        this.wallets.clear();
        
        for (const [address, data] of Object.entries(walletData)) {
            const wallet = Wallet.importWallet(data);
            this.wallets.set(address, wallet);
        }
    }
}

module.exports = { Wallet, WalletManager }; 