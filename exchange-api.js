const express = require('express');
const { YRCExchange, ComplianceModule } = require('./exchange-integration');

const router = express.Router();
const exchange = new YRCExchange();
const compliance = new ComplianceModule();

// Trading Endpoints

// Place a buy/sell order
router.post('/order', (req, res) => {
    try {
        const { userId, type, amount, price } = req.body;
        
        if (!userId || !type || !amount || !price) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Check compliance before placing order
        if (!exchange.checkCompliance(userId, amount * price)) {
            return res.status(403).json({ error: 'Compliance check failed' });
        }

        const order = exchange.placeOrder(userId, type, amount, price);
        
        // Monitor for suspicious activity
        compliance.monitorTransaction({
            userId,
            amount: amount * price,
            type: 'order',
            timestamp: Date.now()
        });

        res.json({
            message: 'Order placed successfully',
            order
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get order book
router.get('/orderbook', (req, res) => {
    try {
        const orderBook = exchange.getOrderBook();
        res.json(orderBook);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get user's orders
router.get('/orders/:userId', (req, res) => {
    try {
        const { userId } = req.params;
        const orders = exchange.getUserOrders(userId);
        res.json(orders);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Cancel order
router.delete('/order/:orderId', (req, res) => {
    try {
        const { orderId } = req.params;
        const { userId } = req.body;
        
        const cancelled = exchange.cancelOrder(orderId, userId);
        
        if (cancelled) {
            res.json({ message: 'Order cancelled successfully' });
        } else {
            res.status(404).json({ error: 'Order not found or unauthorized' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// KYC/AML Endpoints

// Register new user
router.post('/kyc/register', (req, res) => {
    try {
        const userData = req.body;
        const userId = exchange.registerUser(userData);
        
        res.json({
            message: 'User registered successfully',
            userId,
            status: 'pending_verification'
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Submit KYC documents
router.post('/kyc/verify/:userId', (req, res) => {
    try {
        const { userId } = req.params;
        const { documents } = req.body;
        
        exchange.verifyKYC(userId, documents);
        
        res.json({
            message: 'KYC verification submitted',
            status: 'under_review'
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get KYC status
router.get('/kyc/status/:userId', (req, res) => {
    try {
        const { userId } = req.params;
        const user = exchange.kycUsers.get(userId);
        
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        res.json({
            userId,
            status: user.verificationStatus,
            riskLevel: user.riskLevel,
            limits: user.limits
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Price Feed Endpoints

// Get current price and market data
router.get('/price', (req, res) => {
    try {
        const priceFeed = exchange.getPriceFeed();
        res.json(priceFeed);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get price history
router.get('/price/history', (req, res) => {
    try {
        const { timeframe = '24h' } = req.query;
        const priceHistory = exchange.priceHistory;
        
        let filteredHistory;
        switch (timeframe) {
            case '1h':
                filteredHistory = priceHistory.filter(p => 
                    p.timestamp > Date.now() - 60*60*1000
                );
                break;
            case '24h':
                filteredHistory = priceHistory.filter(p => 
                    p.timestamp > Date.now() - 24*60*60*1000
                );
                break;
            case '7d':
                filteredHistory = priceHistory.filter(p => 
                    p.timestamp > Date.now() - 7*24*60*60*1000
                );
                break;
            default:
                filteredHistory = priceHistory;
        }
        
        res.json(filteredHistory);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Compliance Endpoints

// Get compliance report
router.get('/compliance/report', (req, res) => {
    try {
        const report = compliance.generateReport();
        res.json(report);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get suspicious activities
router.get('/compliance/suspicious', (req, res) => {
    try {
        const activities = compliance.suspiciousActivities;
        res.json(activities);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Trading History Endpoints

// Get recent trades
router.get('/trades', (req, res) => {
    try {
        const { limit = 50 } = req.query;
        const trades = exchange.trades
            .sort((a, b) => b.timestamp - a.timestamp)
            .slice(0, parseInt(limit));
        
        res.json(trades);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get user's trading history
router.get('/trades/:userId', (req, res) => {
    try {
        const { userId } = req.params;
        const userTrades = exchange.trades.filter(t => 
            t.buyOrderId === userId || t.sellOrderId === userId
        );
        
        res.json(userTrades);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Market Data Endpoints

// Get market summary
router.get('/market/summary', (req, res) => {
    try {
        const priceFeed = exchange.getPriceFeed();
        const orderBook = exchange.getOrderBook();
        
        const summary = {
            currentPrice: priceFeed.currentPrice,
            volume24h: priceFeed.volume24h,
            change24h: priceFeed.change24h,
            totalOrders: exchange.orderBook.buy.length + exchange.orderBook.sell.length,
            totalTrades: exchange.trades.length,
            orderBookDepth: {
                buy: exchange.orderBook.buy.length,
                sell: exchange.orderBook.sell.length
            }
        };
        
        res.json(summary);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get trading pairs (for future expansion)
router.get('/pairs', (req, res) => {
    try {
        const pairs = [
            {
                symbol: 'YRC/CAD',
                base: 'YRC',
                quote: 'CAD',
                currentPrice: exchange.currentPrice,
                volume24h: exchange.get24HourVolume(),
                change24h: exchange.get24HourChange()
            }
        ];
        
        res.json(pairs);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router; 