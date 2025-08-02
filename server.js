const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const WebSocket = require('ws');
const http = require('http');
const path = require('path');

const { Blockchain, Transaction } = require('./blockchain');
const { Wallet, WalletManager } = require('./wallet');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initialize blockchain and wallet manager
const blockchain = new Blockchain();
const walletManager = new WalletManager();

// Create a default wallet for mining rewards
const defaultWallet = walletManager.createWallet();
console.log('Default wallet created:', defaultWallet.getAddress());

// WebSocket connections
const clients = new Set();

wss.on('connection', (ws) => {
    clients.add(ws);
    
    // Send current blockchain state to new client
    ws.send(JSON.stringify({
        type: 'blockchain_update',
        data: {
            chain: blockchain.chain,
            pendingTransactions: blockchain.pendingTransactions
        }
    }));

    ws.on('close', () => {
        clients.delete(ws);
    });
});

// Broadcast to all connected clients
function broadcast(data) {
    clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
        }
    });
}

// API Routes

// Get blockchain info
app.get('/api/blockchain', (req, res) => {
    res.json({
        chain: blockchain.chain,
        pendingTransactions: blockchain.pendingTransactions,
        difficulty: blockchain.difficulty,
        isChainValid: blockchain.isChainValid()
    });
});

// Get specific block
app.get('/api/blockchain/block/:index', (req, res) => {
    const index = parseInt(req.params.index);
    if (index >= 0 && index < blockchain.chain.length) {
        res.json(blockchain.chain[index]);
    } else {
        res.status(404).json({ error: 'Block not found' });
    }
});

// Mine a new block
app.post('/api/mine', (req, res) => {
    try {
        const { minerAddress } = req.body;
        const address = minerAddress || defaultWallet.getAddress();
        
        blockchain.minePendingTransactions(address);
        
        broadcast({
            type: 'block_mined',
            data: {
                chain: blockchain.chain,
                pendingTransactions: blockchain.pendingTransactions
            }
        });
        
        res.json({
            message: 'New block mined!',
            block: blockchain.getLatestBlock(),
            balance: blockchain.getBalanceOfAddress(address)
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create a new transaction
app.post('/api/transaction', (req, res) => {
    try {
        const { fromAddress, toAddress, amount, privateKey } = req.body;
        
        if (!fromAddress || !toAddress || !amount) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const wallet = walletManager.getWallet(fromAddress);
        if (!wallet) {
            return res.status(404).json({ error: 'Wallet not found' });
        }

        const transaction = wallet.createTransaction(toAddress, parseFloat(amount), blockchain);
        blockchain.addTransaction(transaction);
        
        broadcast({
            type: 'transaction_added',
            data: {
                pendingTransactions: blockchain.pendingTransactions
            }
        });
        
        res.json({
            message: 'Transaction added to pending transactions',
            transaction: transaction
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get balance of an address
app.get('/api/balance/:address', (req, res) => {
    const address = req.params.address;
    const balance = blockchain.getBalanceOfAddress(address);
    res.json({ address, balance });
});

// Wallet management endpoints

// Create a new wallet
app.post('/api/wallet', (req, res) => {
    try {
        const wallet = walletManager.createWallet();
        res.json({
            message: 'Wallet created successfully',
            address: wallet.getAddress(),
            publicKey: wallet.getPublicKey()
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get all wallets
app.get('/api/wallets', (req, res) => {
    const wallets = walletManager.getAllWallets().map(wallet => ({
        address: wallet.getAddress(),
        balance: wallet.getBalance(blockchain)
    }));
    res.json(wallets);
});

// Get specific wallet
app.get('/api/wallet/:address', (req, res) => {
    const address = req.params.address;
    const wallet = walletManager.getWallet(address);
    
    if (!wallet) {
        return res.status(404).json({ error: 'Wallet not found' });
    }
    
    res.json({
        address: wallet.getAddress(),
        balance: wallet.getBalance(blockchain),
        publicKey: wallet.getPublicKey()
    });
});

// Get wallet balance
app.get('/api/wallet/:address/balance', (req, res) => {
    const address = req.params.address;
    const wallet = walletManager.getWallet(address);
    
    if (!wallet) {
        return res.status(404).json({ error: 'Wallet not found' });
    }
    
    const balance = wallet.getBalance(blockchain);
    res.json({ address, balance });
});

// Export wallet
app.get('/api/wallet/:address/export', (req, res) => {
    const address = req.params.address;
    const wallet = walletManager.getWallet(address);
    
    if (!wallet) {
        return res.status(404).json({ error: 'Wallet not found' });
    }
    
    res.json(wallet.exportWallet());
});

// Import wallet
app.post('/api/wallet/import', (req, res) => {
    try {
        const walletData = req.body;
        const wallet = Wallet.importWallet(walletData);
        walletManager.wallets.set(wallet.getAddress(), wallet);
        
        res.json({
            message: 'Wallet imported successfully',
            address: wallet.getAddress()
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get blockchain statistics
app.get('/api/stats', (req, res) => {
    const totalBlocks = blockchain.chain.length;
    const pendingTransactions = blockchain.pendingTransactions.length;
    const totalWallets = walletManager.getAllWallets().length;
    
    // Calculate total supply (mining rewards)
    let totalSupply = 0;
    for (const block of blockchain.chain) {
        for (const transaction of block.transactions) {
            if (transaction.fromAddress === null) {
                totalSupply += transaction.amount;
            }
        }
    }
    
    res.json({
        totalBlocks,
        pendingTransactions,
        totalWallets,
        totalSupply,
        difficulty: blockchain.difficulty,
        isChainValid: blockchain.isChainValid()
    });
});

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log(`Cryptocurrency server running on port ${PORT}`);
    console.log(`Default wallet address: ${defaultWallet.getAddress()}`);
    console.log(`Web interface available at: http://localhost:${PORT}`);
}); 