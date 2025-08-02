const express = require('express');
const WebSocket = require('ws');
const { BitcoinStyleYRC, BitcoinStyleWallet } = require('./bitcoin-style-yrc');
const { WalletManager } = require('./wallet');

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize Bitcoin-style YRC
const yrcNetwork = new BitcoinStyleYRC();
const walletManager = new WalletManager();

// Middleware
app.use(express.json());
app.use(express.static('public'));

// WebSocket server for real-time updates
const server = require('http').createServer(app);
const wss = new WebSocket.Server({ server });

// Bitcoin-style API endpoints

// Get network statistics
app.get('/api/network/stats', (req, res) => {
    try {
        const stats = yrcNetwork.getNetworkStats();
        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get blockchain
app.get('/api/blockchain', (req, res) => {
    try {
        res.json(yrcNetwork.blockchain.chain);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get specific block
app.get('/api/block/:height', (req, res) => {
    try {
        const height = parseInt(req.params.height);
        const block = yrcNetwork.getBlock(height);
        
        if (!block) {
            return res.status(404).json({ error: 'Block not found' });
        }
        
        res.json(block);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get transaction by ID
app.get('/api/transaction/:txId', (req, res) => {
    try {
        const { txId } = req.params;
        const transaction = yrcNetwork.getTransaction(txId);
        
        if (!transaction) {
            return res.status(404).json({ error: 'Transaction not found' });
        }
        
        res.json(transaction);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get mempool (pending transactions)
app.get('/api/mempool', (req, res) => {
    try {
        const mempool = yrcNetwork.getMempool();
        res.json(mempool);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Mine a new block
app.post('/api/mine', (req, res) => {
    try {
        const { minerAddress } = req.body;
        
        if (!minerAddress) {
            return res.status(400).json({ error: 'Miner address required' });
        }
        
        const newBlock = yrcNetwork.mineBlock(minerAddress);
        
        // Broadcast to WebSocket clients
        wss.clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify({
                    type: 'block_mined',
                    block: newBlock,
                    networkStats: yrcNetwork.getNetworkStats()
                }));
            }
        });
        
        res.json({
            message: 'Block mined successfully!',
            block: newBlock,
            reward: yrcNetwork.getCurrentBlockReward(),
            difficulty: yrcNetwork.miningDifficulty
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Add transaction to mempool
app.post('/api/transaction', (req, res) => {
    try {
        const { from, to, amount, signature } = req.body;
        
        if (!from || !to || !amount) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        
        const transaction = {
            id: require('crypto').randomUUID(),
            from,
            to,
            amount: parseFloat(amount),
            timestamp: Date.now(),
            signature
        };
        
        const addedTransaction = yrcNetwork.addTransaction(transaction);
        
        // Broadcast to WebSocket clients
        wss.clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify({
                    type: 'transaction_added',
                    transaction: addedTransaction,
                    mempool: yrcNetwork.getMempool()
                }));
            }
        });
        
        res.json({
            message: 'Transaction added to mempool',
            transaction: addedTransaction
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get balance for address
app.get('/api/balance/:address', (req, res) => {
    try {
        const { address } = req.params;
        const balance = yrcNetwork.getBalance(address);
        
        res.json({
            address,
            balance,
            confirmations: 6 // Standard Bitcoin confirmations
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Add peer to P2P network
app.post('/api/peers', (req, res) => {
    try {
        const { peerAddress } = req.body;
        
        if (!peerAddress) {
            return res.status(400).json({ error: 'Peer address required' });
        }
        
        yrcNetwork.addPeer(peerAddress);
        
        res.json({
            message: 'Peer added successfully',
            peers: Array.from(yrcNetwork.peers)
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get all peers
app.get('/api/peers', (req, res) => {
    try {
        res.json({
            peers: Array.from(yrcNetwork.peers),
            totalPeers: yrcNetwork.peers.size
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Wallet endpoints (Bitcoin-style)
app.post('/api/wallet/create', (req, res) => {
    try {
        const wallet = new BitcoinStyleWallet();
        
        res.json({
            message: 'Bitcoin-style wallet created',
            address: wallet.address,
            privateKey: wallet.privateKey
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create transaction with Bitcoin-style wallet
app.post('/api/wallet/send', (req, res) => {
    try {
        const { fromAddress, toAddress, amount, privateKey } = req.body;
        
        if (!fromAddress || !toAddress || !amount || !privateKey) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        
        // Create wallet instance with provided private key
        const wallet = new BitcoinStyleWallet();
        wallet.address = fromAddress;
        wallet.privateKey = privateKey;
        
        const transaction = wallet.createTransaction(toAddress, parseFloat(amount));
        
        // Add to network
        const addedTransaction = yrcNetwork.addTransaction(transaction);
        
        res.json({
            message: 'Transaction created and broadcasted',
            transaction: addedTransaction
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get mining difficulty
app.get('/api/mining/difficulty', (req, res) => {
    try {
        res.json({
            difficulty: yrcNetwork.miningDifficulty,
            targetBlockTime: yrcNetwork.targetBlockTime,
            blocksSinceAdjustment: yrcNetwork.blocksSinceAdjustment
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get current block reward
app.get('/api/mining/reward', (req, res) => {
    try {
        const currentHeight = yrcNetwork.blockchain.chain.length;
        const halvings = Math.floor(currentHeight / yrcNetwork.halvingInterval);
        const nextHalving = (halvings + 1) * yrcNetwork.halvingInterval;
        
        res.json({
            currentReward: yrcNetwork.getCurrentBlockReward(),
            currentHeight,
            halvings,
            nextHalving,
            blocksUntilHalving: nextHalving - currentHeight
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// WebSocket connection handling
wss.on('connection', (ws) => {
    console.log('New WebSocket connection');
    
    // Send initial network stats
    ws.send(JSON.stringify({
        type: 'network_stats',
        data: yrcNetwork.getNetworkStats()
    }));
    
    ws.on('close', () => {
        console.log('WebSocket connection closed');
    });
});

// Start server
server.listen(PORT, () => {
    console.log(`🚀 Bitcoin-style YRC server running on port ${PORT}`);
    console.log(`🌐 Web interface: http://localhost:${PORT}`);
    console.log(`📊 Network stats: http://localhost:${PORT}/api/network/stats`);
    console.log(`⛏️  Mining difficulty: ${yrcNetwork.miningDifficulty}`);
    console.log(`💰 Current block reward: ${yrcNetwork.getCurrentBlockReward()} YRC`);
    console.log(`🔗 P2P peers: ${yrcNetwork.peers.size}`);
    console.log(`📝 Pending transactions: ${yrcNetwork.pendingTransactions.length}`);
}); 