const crypto = require('crypto');
const { Blockchain, Transaction } = require('./blockchain');

class YRCExchange {
    constructor() {
        this.orderBook = {
            buy: [],  // Buy orders (bids)
            sell: []  // Sell orders (asks)
        };
        this.trades = [];
        this.priceHistory = [];
        this.currentPrice = 1.00; // Starting price in CAD
        this.kycUsers = new Map();
        this.complianceChecks = new Map();
    }

    // Order Management
    placeOrder(userId, type, amount, price) {
        // KYC verification required
        if (!this.kycUsers.has(userId)) {
            throw new Error('KYC verification required for trading');
        }

        const order = {
            id: crypto.randomUUID(),
            userId,
            type, // 'buy' or 'sell'
            amount,
            price,
            timestamp: Date.now(),
            status: 'pending'
        };

        if (type === 'buy') {
            this.orderBook.buy.push(order);
            this.orderBook.buy.sort((a, b) => b.price - a.price); // Highest bid first
        } else {
            this.orderBook.sell.push(order);
            this.orderBook.sell.sort((a, b) => a.price - b.price); // Lowest ask first
        }

        this.matchOrders();
        return order;
    }

    // Order Matching Engine
    matchOrders() {
        while (this.orderBook.buy.length > 0 && this.orderBook.sell.length > 0) {
            const bestBuy = this.orderBook.buy[0];
            const bestSell = this.orderBook.sell[0];

            if (bestBuy.price >= bestSell.price) {
                // Match found!
                const tradePrice = bestSell.price;
                const tradeAmount = Math.min(bestBuy.amount, bestSell.amount);

                // Execute trade
                this.executeTrade(bestBuy, bestSell, tradePrice, tradeAmount);

                // Update order amounts
                bestBuy.amount -= tradeAmount;
                bestSell.amount -= tradeAmount;

                // Remove filled orders
                if (bestBuy.amount === 0) {
                    this.orderBook.buy.shift();
                }
                if (bestSell.amount === 0) {
                    this.orderBook.sell.shift();
                }

                // Update current price
                this.currentPrice = tradePrice;
                this.priceHistory.push({
                    price: tradePrice,
                    timestamp: Date.now()
                });

            } else {
                break; // No more matches
            }
        }
    }

    executeTrade(buyOrder, sellOrder, price, amount) {
        const trade = {
            id: crypto.randomUUID(),
            buyOrderId: buyOrder.id,
            sellOrderId: sellOrder.id,
            price,
            amount,
            timestamp: Date.now()
        };

        this.trades.push(trade);

        // Update blockchain with trade
        this.recordTradeOnBlockchain(trade);
    }

    // Blockchain Integration
    recordTradeOnBlockchain(trade) {
        // Create a transaction on the YRC blockchain
        const transaction = new Transaction(
            trade.sellOrderId, // from
            trade.buyOrderId,  // to
            trade.amount
        );
        
        // Add to pending transactions
        // blockchain.addTransaction(transaction);
    }

    // KYC/AML Compliance
    registerUser(userData) {
        const userId = crypto.randomUUID();
        
        // Simulate KYC verification
        const kycData = {
            userId,
            personalInfo: userData,
            verificationStatus: 'pending',
            documents: [],
            riskLevel: 'low',
            limits: {
                daily: 10000, // CAD
                monthly: 100000,
                yearly: 1000000
            }
        };

        this.kycUsers.set(userId, kycData);
        return userId;
    }

    verifyKYC(userId, documents) {
        const user = this.kycUsers.get(userId);
        if (user) {
            user.verificationStatus = 'verified';
            user.documents = documents;
            user.verifiedAt = Date.now();
        }
    }

    // Compliance Monitoring
    checkCompliance(userId, amount) {
        const user = this.kycUsers.get(userId);
        if (!user) return false;

        // Check daily limits
        const today = new Date().toDateString();
        const dailyTrades = this.trades.filter(t => 
            t.timestamp > Date.now() - 24*60*60*1000
        );

        const dailyVolume = dailyTrades.reduce((sum, trade) => sum + trade.amount * trade.price, 0);
        
        if (dailyVolume + amount > user.limits.daily) {
            throw new Error('Daily trading limit exceeded');
        }

        return true;
    }

    // Price Feed
    getPriceFeed() {
        return {
            currentPrice: this.currentPrice,
            priceHistory: this.priceHistory.slice(-100), // Last 100 trades
            volume24h: this.get24HourVolume(),
            change24h: this.get24HourChange()
        };
    }

    get24HourVolume() {
        const dayAgo = Date.now() - 24*60*60*1000;
        return this.trades
            .filter(t => t.timestamp > dayAgo)
            .reduce((sum, t) => sum + t.amount * t.price, 0);
    }

    get24HourChange() {
        const dayAgo = Date.now() - 24*60*60*1000;
        const oldPrice = this.priceHistory.find(p => p.timestamp < dayAgo)?.price || this.currentPrice;
        return ((this.currentPrice - oldPrice) / oldPrice) * 100;
    }

    // API Endpoints for Exchange Integration
    getOrderBook() {
        return {
            buy: this.orderBook.buy.slice(0, 10), // Top 10 bids
            sell: this.orderBook.sell.slice(0, 10) // Top 10 asks
        };
    }

    getUserOrders(userId) {
        return [
            ...this.orderBook.buy.filter(o => o.userId === userId),
            ...this.orderBook.sell.filter(o => o.userId === userId)
        ];
    }

    cancelOrder(orderId, userId) {
        const buyIndex = this.orderBook.buy.findIndex(o => o.id === orderId && o.userId === userId);
        const sellIndex = this.orderBook.sell.findIndex(o => o.id === orderId && o.userId === userId);

        if (buyIndex !== -1) {
            this.orderBook.buy.splice(buyIndex, 1);
            return true;
        }
        if (sellIndex !== -1) {
            this.orderBook.sell.splice(sellIndex, 1);
            return true;
        }
        return false;
    }
}

// Regulatory Compliance Module
class ComplianceModule {
    constructor() {
        this.suspiciousActivities = [];
        this.reportingThreshold = 10000; // CAD
    }

    monitorTransaction(transaction) {
        // Check for suspicious activity
        if (transaction.amount > this.reportingThreshold) {
            this.flagForReview(transaction);
        }

        // Check for money laundering patterns
        this.checkForPatterns(transaction);
    }

    flagForReview(transaction) {
        this.suspiciousActivities.push({
            transaction,
            timestamp: Date.now(),
            reason: 'Large transaction amount',
            status: 'pending_review'
        });
    }

    checkForPatterns(transaction) {
        // Implement pattern detection algorithms
        // This would include checking for:
        // - Structuring (breaking large amounts into smaller ones)
        // - Rapid buy/sell patterns
        // - Unusual trading hours
        // - Geographic anomalies
    }

    generateReport() {
        return {
            suspiciousActivities: this.suspiciousActivities,
            totalFlagged: this.suspiciousActivities.length,
            reportingThreshold: this.reportingThreshold
        };
    }
}

module.exports = { YRCExchange, ComplianceModule }; 