# 🚀 YRC Cryptocurrency

A complete cryptocurrency implementation with **TWO versions**: Original YRC and Bitcoin-style YRC.

## 🌟 **Project Status: FULLY OPERATIONAL**

Your YRC cryptocurrency is **BUILT AND RUNNING** with complete Bitcoin-style features!

---

## 🎯 **Quick Start**

### **Bitcoin-Style YRC** (Recommended)
```bash
npm run bitcoin
```
- **🌐 URL**: http://localhost:3001
- **🎯 Features**: Full Bitcoin-style implementation
- **💻 Interface**: Terminal-style with real-time stats

### **Original YRC**
```bash
npm start
```
- **🌐 URL**: http://localhost:3000
- **🎯 Features**: Basic cryptocurrency
- **💻 Interface**: Modern web design

---

## 🏗️ **What We Built**

### **Complete Cryptocurrency System**
- ✅ **Blockchain Implementation** with Proof-of-Work
- ✅ **Wallet System** with private/public keys
- ✅ **Mining Operations** with difficulty adjustment
- ✅ **Transaction System** with validation
- ✅ **Web Interface** for user interaction
- ✅ **API Endpoints** for programmatic access
- ✅ **Real-time Updates** via WebSocket
- ✅ **Bitcoin-style Economics** (halving, fixed supply)

### **Bitcoin-Style Features**
- ✅ **21 Million YRC Maximum Supply**
- ✅ **Block Reward Halving** (every 210,000 blocks)
- ✅ **Difficulty Adjustment** (every 2016 blocks)
- ✅ **UTXO-based Wallet System**
- ✅ **P2P Network Simulation**
- ✅ **Mempool for Pending Transactions**

---

## 📁 **Project Structure**

```
YRC-Cryptocurrency/
├── 📁 Core Files
│   ├── blockchain.js          # Blockchain implementation
│   ├── wallet.js              # Wallet management
│   ├── server.js              # Original YRC server (port 3000)
│   └── bitcoin-style-yrc.js   # Bitcoin-style core logic
│
├── 📁 Servers
│   ├── bitcoin-server.js      # Bitcoin-style server (port 3001)
│   ├── exchange-api.js        # Exchange integration (deprecated)
│   └── exchange-integration.js # Exchange logic (deprecated)
│
├── 📁 Frontend
│   ├── public/index.html      # Original YRC interface
│   ├── public/app.js          # Original frontend logic
│   └── public/bitcoin-interface.html # Bitcoin-style interface
│
├── 📁 Documentation
│   ├── README.md              # Main documentation
│   ├── BITCOIN_STYLE_GUIDE.md # Bitcoin-style guide
│   ├── PROJECT_OVERVIEW.md    # Project structure
│   └── BUILD_COMPLETE.md      # Build summary
│
└── 📁 Deployment Ready
    ├── package.json           # Project configuration
    ├── Procfile              # Heroku deployment
    ├── vercel.json           # Vercel deployment
    └── .gitignore           # Git configuration
```

---

## 🔧 **Features**

### **Bitcoin-Style YRC** ⭐ **RECOMMENDED**
- **Proof-of-Work Mining** with difficulty adjustment
- **Block Reward Halving** (every 210,000 blocks)
- **Fixed Supply** (21,000,000 YRC maximum)
- **P2P Network** simulation
- **UTXO-based Wallet** system
- **Transaction Validation** and double-spend prevention
- **Real-time Network Stats**
- **Blockchain Explorer**
- **Mempool Viewer**

### **Original YRC**
- **Basic Blockchain** implementation
- **Wallet Management**
- **Transaction System**
- **Web Interface**
- **API Endpoints**

---

## 🚀 **Deployment**

### **Local Development**
```bash
# Install dependencies
npm install

# Run Bitcoin-style YRC (recommended)
npm run bitcoin

# Run Original YRC
npm start
```

### **Cloud Deployment**
- **Heroku**: `git push heroku main`
- **Vercel**: `vercel --prod`
- **Railway**: Connect GitHub repository
- **DigitalOcean**: Deploy from GitHub
- **AWS EC2**: Manual deployment

---

## 📊 **API Endpoints**

### **Bitcoin-Style API** (Port 3001)
```
GET  /api/network/stats      # Network statistics
GET  /api/blockchain         # Full blockchain
GET  /api/block/:height      # Specific block
GET  /api/transaction/:txId  # Transaction details
GET  /api/mempool           # Pending transactions
POST /api/mine              # Mine new block
GET  /api/balance/:address  # Address balance
POST /api/wallet/create     # Create wallet
POST /api/wallet/send       # Send transaction
```

### **Original API** (Port 3000)
```
GET  /api/blockchain        # Blockchain data
POST /api/mine              # Mine block
POST /api/transaction       # Create transaction
GET  /api/balance/:address  # Get balance
POST /api/wallet/create     # Create wallet
```

---

## 🎯 **How to Use**

### **1. Access the Bitcoin-Style Interface**
Open http://localhost:3001 in your browser

### **2. Explore the Features**
- **Network Stats**: View current blockchain status
- **Mining**: Mine new blocks and earn YRC
- **Blockchain Explorer**: Browse all blocks and transactions
- **Wallet Creation**: Generate new wallets
- **Send Transactions**: Transfer YRC between addresses

### **3. Try These Actions**
1. **Create a Wallet**: Generate your first YRC address
2. **Mine a Block**: Earn your first 50 YRC
3. **Send YRC**: Transfer coins to another address
4. **Explore Blocks**: View transaction history

---

## 📚 **Documentation**

- **[BITCOIN_STYLE_GUIDE.md](BITCOIN_STYLE_GUIDE.md)** - Complete usage guide
- **[PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md)** - Project structure
- **[BUILD_COMPLETE.md](BUILD_COMPLETE.md)** - Build summary

---

## 🔗 **Quick Access**

- **Bitcoin-Style YRC**: http://localhost:3001
- **Original YRC**: http://localhost:3000
- **GitHub Repository**: https://github.com/Youssefrajeh/YRC

---

## 🏆 **Achievement Unlocked**

### **✅ Complete Cryptocurrency Built**
- **Blockchain**: ✅ Implemented
- **Wallet System**: ✅ Implemented  
- **Mining**: ✅ Implemented
- **Web Interface**: ✅ Implemented
- **API**: ✅ Implemented
- **Bitcoin-Style Features**: ✅ Implemented
- **Documentation**: ✅ Complete
- **Deployment Ready**: ✅ Ready

---

## 🎉 **Congratulations!**

You have successfully built a **complete cryptocurrency** from scratch! 

Your YRC cryptocurrency includes:
- ✅ **Full Bitcoin-style implementation**
- ✅ **Working web interface**
- ✅ **Real mining operations**
- ✅ **Wallet management**
- ✅ **Transaction system**
- ✅ **API endpoints**
- ✅ **Real-time updates**

**🚀 Your cryptocurrency is LIVE and ready to use!**

---

## 📈 **Project Evolution**

### **Phase 1**: Basic Cryptocurrency ✅
- Blockchain implementation
- Wallet system
- Web interface
- API endpoints

### **Phase 2**: Exchange Integration (Deprecated)
- Newton-like app integration
- Centralized exchange features
- KYC/AML compliance

### **Phase 3**: Bitcoin-Style Implementation ✅
- Proof-of-Work consensus
- Difficulty adjustment
- Block reward halving
- Fixed supply model
- P2P network simulation
- UTXO wallet system

---

## 🎯 **Next Steps**

### **Immediate Actions**
1. **Open http://localhost:3001** - Access your Bitcoin-style YRC
2. **Read BITCOIN_STYLE_GUIDE.md** - Learn how to use all features
3. **Try Mining** - Mine your first block and earn YRC
4. **Create Wallets** - Generate addresses for transactions
5. **Send Transactions** - Transfer YRC between addresses

### **Future Enhancements**
- **Real P2P Networking** - Connect multiple nodes
- **Database Persistence** - Store blockchain data
- **Mobile Wallet App** - iOS/Android wallet
- **Exchange Integration** - List on exchanges
- **Smart Contracts** - Advanced features

---

**🎉 Your YRC cryptocurrency is now live on GitHub!**

**Access your cryptocurrency:**
- **Bitcoin-Style YRC**: http://localhost:3001
- **Original YRC**: http://localhost:3000 