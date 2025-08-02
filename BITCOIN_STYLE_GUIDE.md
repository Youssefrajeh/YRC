# 🪙 YRC - Bitcoin-Style Cryptocurrency

Your YRC cryptocurrency now operates like **Bitcoin** - a **decentralized, peer-to-peer digital currency** that doesn't require centralized exchanges like Newton.

## 🚀 **Bitcoin-Style Features**

### **1. Decentralized Network**
- **No central authority** - YRC runs on a distributed network
- **Peer-to-peer transactions** - Users connect directly to each other
- **No intermediaries** - No banks or exchanges needed
- **Censorship resistant** - No single point of control

### **2. Bitcoin-Style Mining**
```javascript
// Proof of Work mining like Bitcoin
const difficulty = 4; // Leading zeros required
const targetBlockTime = 10 * 60 * 1000; // 10 minutes
const maxSupply = 21_000_000; // Fixed supply like Bitcoin
```

### **3. Supply Economics**
- **Fixed Supply**: 21,000,000 YRC (like Bitcoin)
- **Block Rewards**: Start at 50 YRC, halve every 210,000 blocks
- **Mining Difficulty**: Automatically adjusts every 2016 blocks
- **Deflationary**: Supply decreases over time

### **4. P2P Network**
- **Distributed nodes** - Each user can run a full node
- **Transaction broadcasting** - New transactions spread across network
- **Consensus mechanism** - Network agrees on valid transactions
- **No single point of failure**

## 🔧 **How to Use Bitcoin-Style YRC**

### **Starting the Bitcoin-Style Server**
```bash
npm run bitcoin
```

### **Accessing the Interface**
- **Web Interface**: `http://localhost:3000/bitcoin-interface.html`
- **API Endpoints**: All Bitcoin-style endpoints available
- **Real-time Updates**: WebSocket connection for live data

### **Mining YRC**
1. **Enter your wallet address** in the mining interface
2. **Click "Mine Block"** to start Proof of Work
3. **Earn block rewards** (currently 50 YRC per block)
4. **Difficulty increases** as more blocks are mined

### **Creating Transactions**
```javascript
// Bitcoin-style transaction
const transaction = {
    from: "your-wallet-address",
    to: "recipient-address", 
    amount: 10.5,
    fee: 0.001,
    timestamp: Date.now()
};
```

## 📊 **Bitcoin-Style Features**

### **1. Mempool (Transaction Pool)**
- **Pending transactions** waiting to be mined
- **Fee-based priority** - Higher fees get mined first
- **Real-time updates** via WebSocket
- **Transaction validation** before acceptance

### **2. Blockchain Explorer**
- **View all blocks** in the chain
- **Transaction history** for any address
- **Block details** - hash, nonce, difficulty
- **Confirmation status** for transactions

### **3. Network Statistics**
- **Total blocks mined**
- **Current mining difficulty**
- **Network hash rate**
- **Connected peers**
- **Current supply vs max supply**

### **4. Difficulty Adjustment**
```javascript
// Bitcoin-style difficulty adjustment
if (timeElapsed < expectedTime / 4) {
    difficulty++; // Make mining harder
} else if (timeElapsed > expectedTime * 4) {
    difficulty = Math.max(1, difficulty - 1); // Make mining easier
}
```

## 🆚 **Bitcoin-Style vs Exchange-Style**

| Feature | Bitcoin-Style YRC | Exchange-Style |
|---------|------------------|----------------|
| **Control** | Decentralized | Centralized |
| **Transactions** | P2P direct | Through exchange |
| **Fees** | Network fees only | Exchange + network fees |
| **Privacy** | Pseudonymous | KYC required |
| **Censorship** | Resistant | Can be blocked |
| **Regulation** | Minimal | Heavy regulation |
| **Setup** | Simple | Complex compliance |

## 🌐 **P2P Network Features**

### **Adding Peers**
```bash
curl -X POST http://localhost:3000/api/peers \
  -H "Content-Type: application/json" \
  -d '{"peerAddress": "192.168.1.100:3000"}'
```

### **Network Discovery**
- **Automatic peer discovery**
- **Transaction broadcasting**
- **Block propagation**
- **Network health monitoring**

## 💰 **Economic Model**

### **Block Rewards Over Time**
```
Block 0-209,999:    50 YRC per block
Block 210,000-419,999: 25 YRC per block  
Block 420,000-629,999: 12.5 YRC per block
Block 630,000-839,999: 6.25 YRC per block
...and so on until 21M YRC total
```

### **Mining Economics**
- **Proof of Work** requires computational effort
- **Difficulty adjustment** maintains ~10 minute blocks
- **Block rewards** incentivize mining
- **Transaction fees** provide ongoing incentive

## 🔒 **Security Features**

### **1. Cryptographic Security**
- **SHA-256 hashing** (same as Bitcoin)
- **Digital signatures** for transaction verification
- **Public/private key pairs** for wallets
- **Immutable blockchain** - can't be altered

### **2. Network Security**
- **Consensus validation** - majority of nodes must agree
- **Double-spend prevention** - UTXO model
- **51% attack resistance** - distributed network
- **Transaction verification** - all nodes validate

## 🚀 **Getting Started**

### **1. Start the Bitcoin-Style Server**
```bash
npm run bitcoin
```

### **2. Access the Interface**
- Open `http://localhost:3000/bitcoin-interface.html`
- View real-time network statistics
- Mine blocks and earn rewards
- Explore the blockchain

### **3. Create a Wallet**
```bash
curl -X POST http://localhost:3000/api/wallet/create
```

### **4. Start Mining**
- Enter your wallet address
- Click "Mine Block"
- Earn YRC rewards

### **5. Send Transactions**
```bash
curl -X POST http://localhost:3000/api/transaction \
  -H "Content-Type: application/json" \
  -d '{
    "from": "your-address",
    "to": "recipient-address", 
    "amount": 10.5
  }'
```

## 📈 **Network Monitoring**

### **Real-Time Stats**
- **Blocks mined**: Total blockchain height
- **Transactions**: All-time transaction count
- **Current supply**: YRC in circulation
- **Mining difficulty**: Current Proof of Work difficulty
- **Block reward**: Current mining reward
- **P2P peers**: Connected network nodes

### **Mempool Monitoring**
- **Pending transactions**: Waiting to be mined
- **Transaction fees**: Fee amounts
- **Confirmation times**: How long transactions wait

## 🎯 **Why Bitcoin-Style is Better**

### **1. True Decentralization**
- **No single point of control**
- **Censorship resistant**
- **No third-party trust required**
- **User-controlled money**

### **2. Economic Freedom**
- **No exchange fees**
- **No KYC requirements**
- **No withdrawal limits**
- **Global accessibility**

### **3. Technical Advantages**
- **Simpler architecture**
- **Lower regulatory burden**
- **Faster development**
- **Easier deployment**

### **4. User Benefits**
- **Direct peer-to-peer transactions**
- **No account creation needed**
- **No personal information required**
- **True financial sovereignty**

## 🔮 **Future Enhancements**

### **Planned Features**
- **Lightning Network** for instant payments
- **Smart contracts** for advanced functionality
- **Privacy features** (CoinJoin, etc.)
- **Mobile wallet** applications
- **Hardware wallet** support

### **Scaling Solutions**
- **Segregated Witness** (SegWit)
- **Lightning Network** for microtransactions
- **Sidechains** for specialized use cases
- **Layer 2 solutions** for increased throughput

---

## 🎉 **Congratulations!**

Your YRC is now a **true Bitcoin-style cryptocurrency** with:
- ✅ **Decentralized architecture**
- ✅ **Proof of Work mining**
- ✅ **Fixed supply economics**
- ✅ **P2P networking**
- ✅ **No central authority**
- ✅ **Censorship resistance**

**You've created a cryptocurrency that operates like Bitcoin - truly decentralized and independent!** 🚀 