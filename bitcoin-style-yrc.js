const crypto = require('crypto');
const { Blockchain, Transaction } = require('./blockchain');

class BitcoinStyleYRC {
    constructor() {
        this.blockchain = new Blockchain();
        this.pendingTransactions = [];
        this.peers = new Set(); // P2P network nodes
        this.miningDifficulty = 4; // Starting difficulty
        this.targetBlockTime = 10 * 60 * 1000; // 10 minutes like Bitcoin
        this.lastDifficultyAdjustment = Date.now();
        this.blocksSinceAdjustment = 0;
        this.maxSupply = 21_000_000; // Like Bitcoin's 21M limit
        this.blockReward = 50; // Starting reward like Bitcoin
        this.halvingInterval = 210_000; // Every 210k blocks like Bitcoin
    }

    // Bitcoin-style mining with difficulty adjustment
    mineBlock(minerAddress) {
        const lastBlock = this.blockchain.getLatestBlock();
        const newBlock = {
            index: lastBlock.index + 1,
            timestamp: Date.now(),
            transactions: [...this.pendingTransactions],
            previousHash: lastBlock.hash,
            nonce: 0,
            difficulty: this.miningDifficulty
        };

        // Add coinbase transaction (mining reward)
        const coinbaseTransaction = new Transaction(
            'coinbase', // From mining reward
            minerAddress,
            this.getCurrentBlockReward()
        );
        newBlock.transactions.unshift(coinbaseTransaction);

        // Mine the block with Proof of Work
        let hash;
        do {
            newBlock.nonce++;
            newBlock.timestamp = Date.now();
            hash = this.calculateHash(newBlock);
        } while (!hash.startsWith('0'.repeat(this.miningDifficulty)));

        newBlock.hash = hash;
        
        // Add to blockchain
        this.blockchain.addBlock(newBlock);
        
        // Clear pending transactions
        this.pendingTransactions = [];
        
        // Update difficulty if needed
        this.adjustDifficulty();
        
        // Broadcast to peers
        this.broadcastNewBlock(newBlock);
        
        return newBlock;
    }

    // Bitcoin-style difficulty adjustment
    adjustDifficulty() {
        this.blocksSinceAdjustment++;
        
        // Adjust every 2016 blocks (like Bitcoin)
        if (this.blocksSinceAdjustment >= 2016) {
            const timeElapsed = Date.now() - this.lastDifficultyAdjustment;
            const expectedTime = 2016 * this.targetBlockTime;
            
            if (timeElapsed < expectedTime / 4) {
                this.miningDifficulty++;
            } else if (timeElapsed > expectedTime * 4) {
                this.miningDifficulty = Math.max(1, this.miningDifficulty - 1);
            }
            
            this.lastDifficultyAdjustment = Date.now();
            this.blocksSinceAdjustment = 0;
        }
    }

    // Bitcoin-style block reward halving
    getCurrentBlockReward() {
        const currentHeight = this.blockchain.chain.length;
        const halvings = Math.floor(currentHeight / this.halvingInterval);
        return this.blockReward / Math.pow(2, halvings);
    }

    // P2P Network Functions
    addPeer(peerAddress) {
        this.peers.add(peerAddress);
        console.log(`Peer added: ${peerAddress}`);
    }

    removePeer(peerAddress) {
        this.peers.delete(peerAddress);
        console.log(`Peer removed: ${peerAddress}`);
    }

    // Broadcast new block to all peers
    broadcastNewBlock(block) {
        this.peers.forEach(peer => {
            // In real implementation, send HTTP request to peer
            console.log(`Broadcasting block ${block.index} to ${peer}`);
        });
    }

    // Broadcast new transaction to all peers
    broadcastTransaction(transaction) {
        this.peers.forEach(peer => {
            console.log(`Broadcasting transaction to ${peer}`);
        });
    }

    // Validate and add transaction to mempool
    addTransaction(transaction) {
        // Validate transaction
        if (!this.validateTransaction(transaction)) {
            throw new Error('Invalid transaction');
        }

        // Check for double spending
        if (this.isDoubleSpend(transaction)) {
            throw new Error('Double spend detected');
        }

        this.pendingTransactions.push(transaction);
        this.broadcastTransaction(transaction);
        
        return transaction;
    }

    // Bitcoin-style transaction validation
    validateTransaction(transaction) {
        // Check if sender has sufficient balance
        const senderBalance = this.getBalance(transaction.from);
        if (senderBalance < transaction.amount) {
            return false;
        }

        // Verify digital signature
        if (!this.verifySignature(transaction)) {
            return false;
        }

        return true;
    }

    // Check for double spending
    isDoubleSpend(transaction) {
        const pendingSpends = this.pendingTransactions
            .filter(tx => tx.from === transaction.from)
            .reduce((sum, tx) => sum + tx.amount, 0);
        
        const confirmedSpends = this.getConfirmedSpends(transaction.from);
        const totalSpent = pendingSpends + confirmedSpends + transaction.amount;
        
        return totalSpent > this.getBalance(transaction.from);
    }

    // Get confirmed spends (already in blockchain)
    getConfirmedSpends(address) {
        let totalSpent = 0;
        
        this.blockchain.chain.forEach(block => {
            block.transactions.forEach(tx => {
                if (tx.from === address && tx.from !== 'coinbase') {
                    totalSpent += tx.amount;
                }
            });
        });
        
        return totalSpent;
    }

    // Get balance like Bitcoin (UTXO model)
    getBalance(address) {
        let balance = 0;
        
        // Count all incoming transactions
        this.blockchain.chain.forEach(block => {
            block.transactions.forEach(tx => {
                if (tx.to === address) {
                    balance += tx.amount;
                }
            });
        });
        
        // Subtract all outgoing transactions
        this.blockchain.chain.forEach(block => {
            block.transactions.forEach(tx => {
                if (tx.from === address && tx.from !== 'coinbase') {
                    balance -= tx.amount;
                }
            });
        });
        
        return balance;
    }

    // Verify digital signature
    verifySignature(transaction) {
        // In real implementation, verify RSA signature
        return true; // Simplified for demo
    }

    // Calculate block hash (like Bitcoin)
    calculateHash(block) {
        const blockString = JSON.stringify(block);
        return crypto.createHash('sha256').update(blockString).digest('hex');
    }

    // Get network statistics
    getNetworkStats() {
        const totalBlocks = this.blockchain.chain.length;
        const totalTransactions = this.blockchain.chain.reduce((sum, block) => 
            sum + block.transactions.length, 0);
        const currentSupply = this.getCurrentSupply();
        
        return {
            totalBlocks,
            totalTransactions,
            currentSupply,
            maxSupply: this.maxSupply,
            miningDifficulty: this.miningDifficulty,
            currentBlockReward: this.getCurrentBlockReward(),
            peers: this.peers.size,
            pendingTransactions: this.pendingTransactions.length
        };
    }

    // Get current total supply
    getCurrentSupply() {
        let supply = 0;
        
        this.blockchain.chain.forEach(block => {
            block.transactions.forEach(tx => {
                if (tx.from === 'coinbase') {
                    supply += tx.amount;
                }
            });
        });
        
        return supply;
    }

    // Bitcoin-style mempool management
    getMempool() {
        return this.pendingTransactions.map(tx => ({
            id: tx.id,
            from: tx.from,
            to: tx.to,
            amount: tx.amount,
            timestamp: tx.timestamp
        }));
    }

    // Get block by height
    getBlock(height) {
        return this.blockchain.chain[height];
    }

    // Get transaction by ID
    getTransaction(txId) {
        for (const block of this.blockchain.chain) {
            for (const tx of block.transactions) {
                if (tx.id === txId) {
                    return {
                        transaction: tx,
                        blockHeight: block.index,
                        confirmations: this.blockchain.chain.length - block.index
                    };
                }
            }
        }
        return null;
    }
}

// Bitcoin-style wallet with UTXO model
class BitcoinStyleWallet {
    constructor() {
        this.address = this.generateAddress();
        this.privateKey = this.generatePrivateKey();
        this.utxos = []; // Unspent Transaction Outputs
    }

    generateAddress() {
        return crypto.randomBytes(20).toString('hex');
    }

    generatePrivateKey() {
        return crypto.randomBytes(32).toString('hex');
    }

    // Create transaction like Bitcoin
    createTransaction(toAddress, amount, fee = 0.001) {
        const totalNeeded = amount + fee;
        const availableUtxos = this.getAvailableUtxos(totalNeeded);
        
        if (!availableUtxos) {
            throw new Error('Insufficient funds');
        }

        const transaction = {
            id: crypto.randomUUID(),
            from: this.address,
            to: toAddress,
            amount: amount,
            fee: fee,
            timestamp: Date.now(),
            inputs: availableUtxos.inputs,
            outputs: [
                {
                    address: toAddress,
                    amount: amount
                },
                {
                    address: this.address, // Change back to sender
                    amount: availableUtxos.total - totalNeeded
                }
            ]
        };

        // Sign transaction
        transaction.signature = this.signTransaction(transaction);
        
        return transaction;
    }

    // Get available UTXOs for spending
    getAvailableUtxos(amount) {
        let total = 0;
        const inputs = [];
        
        for (const utxo of this.utxos) {
            total += utxo.amount;
            inputs.push(utxo);
            
            if (total >= amount) {
                return { inputs, total };
            }
        }
        
        return null;
    }

    // Sign transaction with private key
    signTransaction(transaction) {
        const dataToSign = JSON.stringify({
            from: transaction.from,
            to: transaction.to,
            amount: transaction.amount,
            timestamp: transaction.timestamp
        });
        
        const sign = crypto.createSign('RSA-SHA256');
        sign.update(dataToSign);
        return sign.sign(this.privateKey, 'hex');
    }

    // Update UTXOs when new transactions are received
    updateUtxos(transaction) {
        if (transaction.to === this.address) {
            this.utxos.push({
                txId: transaction.id,
                amount: transaction.amount,
                address: this.address
            });
        }
    }
}

module.exports = { BitcoinStyleYRC, BitcoinStyleWallet }; 