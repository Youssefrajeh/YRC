// Global variables
let ws = null;
let wallets = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeWebSocket();
    loadInitialData();
    updateWalletSelect();
});

// WebSocket connection
function initializeWebSocket() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}`;
    
    ws = new WebSocket(wsUrl);
    
    ws.onopen = function() {
        console.log('WebSocket connected');
        showAlert('Connected to blockchain network', 'info');
    };
    
    ws.onmessage = function(event) {
        const data = JSON.parse(event.data);
        handleWebSocketMessage(data);
    };
    
    ws.onclose = function() {
        console.log('WebSocket disconnected');
        showAlert('Disconnected from blockchain network', 'error');
        // Try to reconnect after 5 seconds
        setTimeout(initializeWebSocket, 5000);
    };
    
    ws.onerror = function(error) {
        console.error('WebSocket error:', error);
        showAlert('Connection error', 'error');
    };
}

// Handle WebSocket messages
function handleWebSocketMessage(data) {
    switch(data.type) {
        case 'blockchain_update':
            updateBlockchainData(data.data);
            break;
        case 'block_mined':
            showAlert('New block mined!', 'success');
            updateBlockchainData(data.data);
            break;
        case 'transaction_added':
            showAlert('New transaction added!', 'info');
            updateBlockchainData(data.data);
            break;
    }
}

// Load initial data
async function loadInitialData() {
    try {
        await Promise.all([
            loadStats(),
            loadWallets(),
            loadPendingTransactions(),
            loadBlockchainData()
        ]);
    } catch (error) {
        console.error('Error loading initial data:', error);
        showAlert('Error loading data', 'error');
    }
}

// API functions
async function apiCall(endpoint, options = {}) {
    const defaultOptions = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    };
    
    const response = await fetch(`/api${endpoint}`, { ...defaultOptions, ...options });
    
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'API request failed');
    }
    
    return response.json();
}

// Load statistics
async function loadStats() {
    try {
        const stats = await apiCall('/stats');
        displayStats(stats);
    } catch (error) {
        console.error('Error loading stats:', error);
        document.getElementById('stats').innerHTML = '<div class="alert alert-error">Error loading statistics</div>';
    }
}

// Display statistics
function displayStats(stats) {
    const statsContainer = document.getElementById('stats');
    statsContainer.innerHTML = `
        <div class="stat-item">
            <div class="stat-value">${stats.totalBlocks}</div>
            <div class="stat-label">Total Blocks</div>
        </div>
        <div class="stat-item">
            <div class="stat-value">${stats.pendingTransactions}</div>
            <div class="stat-label">Pending Transactions</div>
        </div>
        <div class="stat-item">
            <div class="stat-value">${stats.totalWallets}</div>
            <div class="stat-label">Total Wallets</div>
        </div>
        <div class="stat-item">
            <div class="stat-value">${stats.totalSupply}</div>
            <div class="stat-label">Total Supply</div>
        </div>
        <div class="stat-item">
            <div class="stat-value">${stats.difficulty}</div>
            <div class="stat-label">Mining Difficulty</div>
        </div>
        <div class="stat-item">
            <div class="stat-value">${stats.isChainValid ? 'Valid' : 'Invalid'}</div>
            <div class="stat-label">Chain Status</div>
        </div>
    `;
}

// Load wallets
async function loadWallets() {
    try {
        wallets = await apiCall('/wallets');
        displayWallets(wallets);
        updateWalletSelect();
    } catch (error) {
        console.error('Error loading wallets:', error);
        document.getElementById('wallets').innerHTML = '<div class="alert alert-error">Error loading wallets</div>';
    }
}

// Display wallets
function displayWallets(walletList) {
    const walletsContainer = document.getElementById('wallets');
    const walletListContainer = document.getElementById('walletList');
    
    if (walletList.length === 0) {
        const noWalletsMessage = '<div class="alert alert-info">No wallets found. Create your first wallet!</div>';
        walletsContainer.innerHTML = noWalletsMessage;
        walletListContainer.innerHTML = noWalletsMessage;
        return;
    }
    
    const walletHTML = walletList.map(wallet => `
        <div class="wallet-item">
            <div>
                <div class="wallet-address">${wallet.address}</div>
                <small>Balance: <span class="wallet-balance">${wallet.balance} YRC</span></small>
            </div>
            <div>
                <button class="btn btn-secondary" onclick="exportWallet('${wallet.address}')">
                    <i class="fas fa-download"></i> Export
                </button>
            </div>
        </div>
    `).join('');
    
    walletsContainer.innerHTML = walletHTML;
    walletListContainer.innerHTML = walletHTML;
}

// Update wallet select dropdown
function updateWalletSelect() {
    const select = document.getElementById('fromWallet');
    select.innerHTML = '<option value="">Select a wallet...</option>';
    
    wallets.forEach(wallet => {
        const option = document.createElement('option');
        option.value = wallet.address;
        option.textContent = `${wallet.address} (${wallet.balance} YRC)`;
        select.appendChild(option);
    });
}

// Create wallet
async function createWallet() {
    try {
        const result = await apiCall('/wallet', { method: 'POST' });
        showAlert('Wallet created successfully!', 'success');
        await loadWallets();
    } catch (error) {
        console.error('Error creating wallet:', error);
        showAlert('Error creating wallet: ' + error.message, 'error');
    }
}

// Export wallet
async function exportWallet(address) {
    try {
        const walletData = await apiCall(`/wallet/${address}/export`);
        const dataStr = JSON.stringify(walletData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `wallet_${address.substring(0, 8)}.json`;
        link.click();
        
        showAlert('Wallet exported successfully!', 'success');
    } catch (error) {
        console.error('Error exporting wallet:', error);
        showAlert('Error exporting wallet: ' + error.message, 'error');
    }
}

// Import wallet
async function importWallet() {
    const importData = document.getElementById('importData').value.trim();
    
    if (!importData) {
        showAlert('Please enter wallet data', 'error');
        return;
    }
    
    try {
        const walletData = JSON.parse(importData);
        await apiCall('/wallet/import', {
            method: 'POST',
            body: JSON.stringify(walletData)
        });
        
        showAlert('Wallet imported successfully!', 'success');
        document.getElementById('importData').value = '';
        await loadWallets();
    } catch (error) {
        console.error('Error importing wallet:', error);
        showAlert('Error importing wallet: ' + error.message, 'error');
    }
}

// Send transaction
async function sendTransaction() {
    const fromAddress = document.getElementById('fromWallet').value;
    const toAddress = document.getElementById('toAddress').value;
    const amount = parseFloat(document.getElementById('amount').value);
    
    if (!fromAddress || !toAddress || !amount || amount <= 0) {
        showAlert('Please fill in all fields with valid values', 'error');
        return;
    }
    
    try {
        await apiCall('/transaction', {
            method: 'POST',
            body: JSON.stringify({
                fromAddress,
                toAddress,
                amount
            })
        });
        
        showAlert('Transaction sent successfully!', 'success');
        document.getElementById('toAddress').value = '';
        document.getElementById('amount').value = '';
        await loadPendingTransactions();
    } catch (error) {
        console.error('Error sending transaction:', error);
        showAlert('Error sending transaction: ' + error.message, 'error');
    }
}

// Mine block
async function mineBlock() {
    const minerAddress = document.getElementById('minerAddress').value;
    
    try {
        const result = await apiCall('/mine', {
            method: 'POST',
            body: JSON.stringify({ minerAddress })
        });
        
        showAlert('Block mined successfully! Reward: ' + result.balance + ' YRC', 'success');
        await loadStats();
        await loadWallets();
    } catch (error) {
        console.error('Error mining block:', error);
        showAlert('Error mining block: ' + error.message, 'error');
    }
}

// Load pending transactions
async function loadPendingTransactions() {
    try {
        const blockchain = await apiCall('/blockchain');
        displayPendingTransactions(blockchain.pendingTransactions);
    } catch (error) {
        console.error('Error loading pending transactions:', error);
        document.getElementById('pendingTransactions').innerHTML = '<div class="alert alert-error">Error loading transactions</div>';
    }
}

// Display pending transactions
function displayPendingTransactions(transactions) {
    const container = document.getElementById('pendingTransactions');
    
    if (transactions.length === 0) {
        container.innerHTML = '<div class="alert alert-info">No pending transactions</div>';
        return;
    }
    
    const transactionsHTML = transactions.map(tx => `
        <div class="transaction-item">
            <div><strong>From:</strong> ${tx.fromAddress || 'Mining Reward'}</div>
            <div><strong>To:</strong> ${tx.toAddress}</div>
            <div><strong>Amount:</strong> ${tx.amount} YRC</div>
            <div class="transaction-details">
                <div><strong>Timestamp:</strong> ${new Date(tx.timestamp).toLocaleString()}</div>
                <div><strong>Hash:</strong> <span class="block-hash">${tx.calculateHash ? tx.calculateHash() : 'N/A'}</span></div>
            </div>
        </div>
    `).join('');
    
    container.innerHTML = transactionsHTML;
}

// Load blockchain data
async function loadBlockchainData() {
    try {
        const blockchain = await apiCall('/blockchain');
        displayBlockchainData(blockchain.chain);
    } catch (error) {
        console.error('Error loading blockchain:', error);
        document.getElementById('blockchainData').innerHTML = '<div class="alert alert-error">Error loading blockchain</div>';
    }
}

// Display blockchain data
function displayBlockchainData(chain) {
    const container = document.getElementById('blockchainData');
    
    const blocksHTML = chain.map((block, index) => `
        <div class="block-item">
            <div><strong>Block #${index}</strong></div>
            <div><strong>Hash:</strong> <span class="block-hash">${block.hash}</span></div>
            <div><strong>Previous Hash:</strong> <span class="block-hash">${block.previousHash}</span></div>
            <div><strong>Timestamp:</strong> ${new Date(block.timestamp).toLocaleString()}</div>
            <div><strong>Nonce:</strong> ${block.nonce}</div>
            <div><strong>Transactions:</strong> ${block.transactions.length}</div>
        </div>
    `).join('');
    
    container.innerHTML = blocksHTML;
}

// Update blockchain data (called from WebSocket)
function updateBlockchainData(data) {
    if (data.chain) {
        displayBlockchainData(data.chain);
    }
    if (data.pendingTransactions) {
        displayPendingTransactions(data.pendingTransactions);
    }
    loadStats();
    loadWallets();
}

// Search blockchain
async function searchBlockchain() {
    const query = document.getElementById('searchQuery').value.trim();
    
    if (!query) {
        showAlert('Please enter a search query', 'error');
        return;
    }
    
    try {
        // Try to find as address first
        const balance = await apiCall(`/balance/${query}`);
        displaySearchResults({ type: 'address', data: balance });
    } catch (error) {
        // If not found as address, search in blockchain
        try {
            const blockchain = await apiCall('/blockchain');
            const block = blockchain.chain.find(b => b.hash === query);
            if (block) {
                displaySearchResults({ type: 'block', data: block });
            } else {
                showAlert('No results found', 'info');
            }
        } catch (searchError) {
            showAlert('No results found', 'info');
        }
    }
}

// Display search results
function displaySearchResults(result) {
    const container = document.getElementById('searchResults');
    
    if (result.type === 'address') {
        container.innerHTML = `
            <div class="alert alert-info">
                <strong>Address:</strong> ${result.data.address}<br>
                <strong>Balance:</strong> ${result.data.balance} YRC
            </div>
        `;
    } else if (result.type === 'block') {
        container.innerHTML = `
            <div class="alert alert-info">
                <strong>Block Hash:</strong> ${result.data.hash}<br>
                <strong>Previous Hash:</strong> ${result.data.previousHash}<br>
                <strong>Timestamp:</strong> ${new Date(result.data.timestamp).toLocaleString()}<br>
                <strong>Transactions:</strong> ${result.data.transactions.length}
            </div>
        `;
    }
}

// Tab switching
function showTab(tabName) {
    // Hide all tab contents
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(content => content.classList.remove('active'));
    
    // Remove active class from all tabs
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => tab.classList.remove('active'));
    
    // Show selected tab content
    document.getElementById(tabName).classList.add('active');
    
    // Add active class to selected tab
    event.target.classList.add('active');
    
    // Load data for specific tabs
    switch(tabName) {
        case 'dashboard':
            loadStats();
            loadWallets();
            loadPendingTransactions();
            break;
        case 'wallet':
            loadWallets();
            break;
        case 'transaction':
            loadPendingTransactions();
            break;
        case 'mining':
            loadStats();
            break;
        case 'blockchain':
            loadBlockchainData();
            break;
    }
}

// Show alert
function showAlert(message, type = 'info') {
    const alertsContainer = document.getElementById('alerts');
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    alertsContainer.appendChild(alert);
    
    // Remove alert after 5 seconds
    setTimeout(() => {
        if (alert.parentNode) {
            alert.parentNode.removeChild(alert);
        }
    }, 5000);
}

// Auto-refresh data every 30 seconds
setInterval(() => {
    if (document.querySelector('.tab-content.active').id === 'dashboard') {
        loadStats();
        loadWallets();
        loadPendingTransactions();
    }
}, 30000); 