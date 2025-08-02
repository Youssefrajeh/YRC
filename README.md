# YRC - Your Personal Cryptocurrency

A complete cryptocurrency implementation with blockchain, wallet management, and web interface. This project demonstrates the core concepts of blockchain technology including proof-of-work consensus, digital signatures, and distributed ledger.

## 🚀 Features

### Core Blockchain Features
- **Proof-of-Work Consensus**: Secure mining with configurable difficulty
- **Digital Signatures**: RSA-based transaction signing and verification
- **Blockchain Validation**: Automatic chain integrity verification
- **Transaction System**: Send and receive cryptocurrency
- **Mining Rewards**: Earn coins by mining new blocks

### Wallet Management
- **Multiple Wallets**: Create and manage multiple wallets
- **Import/Export**: Backup and restore wallet data
- **Balance Tracking**: Real-time balance monitoring
- **Transaction History**: View all transactions

### Web Interface
- **Modern UI**: Beautiful, responsive design
- **Real-time Updates**: WebSocket connection for live updates
- **Dashboard**: Comprehensive overview of blockchain status
- **Blockchain Explorer**: Browse blocks and transactions
- **Search Functionality**: Find addresses and blocks

### API Endpoints
- **RESTful API**: Complete API for programmatic access
- **WebSocket Support**: Real-time blockchain updates
- **CORS Enabled**: Cross-origin resource sharing

## 📋 Prerequisites

- Node.js (version 14 or higher)
- npm (comes with Node.js)

## 🛠️ Installation

1. **Clone or download the project**
   ```bash
   # If you have git installed
   git clone <repository-url>
   cd Crypto
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. **Access the web interface**
   Open your browser and go to: `http://localhost:3000`

## 🎯 Quick Start Guide

### 1. Create Your First Wallet
1. Open the web interface at `http://localhost:3000`
2. Click on the "Wallet" tab
3. Click "Create New Wallet"
4. Your wallet address and balance will be displayed

### 2. Mine Your First Coins
1. Go to the "Mining" tab
2. Click "Mine Block" to earn mining rewards
3. Each mined block gives you 100 YRC as a reward

### 3. Send Transactions
1. Create at least two wallets
2. Go to the "Send" tab
3. Select your wallet, enter recipient address and amount
4. Click "Send Transaction"
5. Mine a block to confirm the transaction

### 4. Explore the Blockchain
1. Go to the "Blockchain" tab
2. View all blocks and their details
3. Use the search function to find specific addresses or blocks

## 📚 API Documentation

### Blockchain Endpoints

#### GET `/api/blockchain`
Get the complete blockchain data
```json
{
  "chain": [...],
  "pendingTransactions": [...],
  "difficulty": 2,
  "isChainValid": true
}
```

#### GET `/api/blockchain/block/:index`
Get a specific block by index
```json
{
  "timestamp": 1234567890,
  "transactions": [...],
  "previousHash": "...",
  "hash": "...",
  "nonce": 123
}
```

#### POST `/api/mine`
Mine a new block
```json
{
  "minerAddress": "optional-miner-address"
}
```

### Transaction Endpoints

#### POST `/api/transaction`
Create a new transaction
```json
{
  "fromAddress": "sender-address",
  "toAddress": "recipient-address",
  "amount": 50.0
}
```

#### GET `/api/balance/:address`
Get balance of an address
```json
{
  "address": "wallet-address",
  "balance": 100.0
}
```

### Wallet Endpoints

#### POST `/api/wallet`
Create a new wallet
```json
{
  "message": "Wallet created successfully",
  "address": "new-wallet-address",
  "publicKey": "public-key"
}
```

#### GET `/api/wallets`
Get all wallets
```json
[
  {
    "address": "wallet-address",
    "balance": 100.0
  }
]
```

#### GET `/api/wallet/:address/export`
Export wallet data
```json
{
  "address": "wallet-address",
  "publicKey": "public-key",
  "privateKey": "private-key"
}
```

#### POST `/api/wallet/import`
Import wallet from backup
```json
{
  "address": "wallet-address",
  "publicKey": "public-key",
  "privateKey": "private-key"
}
```

### Statistics Endpoints

#### GET `/api/stats`
Get blockchain statistics
```json
{
  "totalBlocks": 5,
  "pendingTransactions": 2,
  "totalWallets": 3,
  "totalSupply": 500,
  "difficulty": 2,
  "isChainValid": true
}
```

## 🔧 Configuration

### Mining Difficulty
The mining difficulty can be adjusted in `blockchain.js`:
```javascript
this.difficulty = 2; // Increase for harder mining
```

### Mining Reward
The mining reward can be modified in `blockchain.js`:
```javascript
this.miningReward = 100; // YRC per mined block
```

### Server Port
Change the port in `server.js`:
```javascript
const PORT = process.env.PORT || 3000;
```

## 🏗️ Project Structure

```
Crypto/
├── blockchain.js          # Core blockchain implementation
├── wallet.js             # Wallet management system
├── server.js             # Express server and API endpoints
├── package.json          # Dependencies and scripts
├── public/               # Web interface files
│   ├── index.html        # Main HTML page
│   └── app.js           # Frontend JavaScript
└── README.md            # This file
```

## 🔒 Security Features

- **Digital Signatures**: All transactions are cryptographically signed
- **Hash Verification**: Block integrity is verified using SHA-256
- **Chain Validation**: Automatic blockchain integrity checks
- **Private Key Protection**: Private keys are stored securely

## 🚨 Important Notes

1. **This is a demonstration project** - Not suitable for production use
2. **Private keys are stored in memory** - In production, use secure key storage
3. **No persistent storage** - Blockchain resets when server restarts
4. **Single node** - This is a simplified single-node implementation

## 🛠️ Development

### Running in Development Mode
```bash
npm run dev
```

### Running Tests
```bash
npm test
```

### Building for Production
```bash
npm run build
```

## 🤝 Contributing

1. Fork the project
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Built with Node.js and Express.js
- Uses WebSocket for real-time updates
- Font Awesome for icons
- Modern CSS for styling

## 📞 Support

If you encounter any issues or have questions:
1. Check the console for error messages
2. Ensure all dependencies are installed
3. Verify Node.js version compatibility
4. Check that port 3000 is available

---

**Happy Mining! 🪙⛏️** 