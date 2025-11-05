// Telegram Web App Integration
const tg = window.Telegram.WebApp;
tg.expand();

// Mining Engine
class MiningEngine {
    constructor() {
        this.balance = 0;
        this.hashrate = 1.0;
        this.isMining = false;
        this.miningInterval = null;
        this.lastUpdate = Date.now();
        
        // Upgrades System
        this.upgrades = {
            gpu: { cost: 100, hashpower: 2.0, owned: 0 },
            asic: { cost: 500, hashpower: 10.0, owned: 0 },
            farm: { cost: 2000, hashpower: 50.0, owned: 0 },
            quantum: { cost: 10000, hashpower: 200.0, owned: 0 }
        };
        
        this.loadProgress();
        this.init();
    }

    init() {
        this.updateDisplay();
        this.setupTelegram();
        
        // Auto-save alle 30 Sekunden
        setInterval(() => this.saveProgress(), 30000);
    }

    setupTelegram() {
        // Telegram User Data
        const user = tg.initDataUnsafe?.user;
        if (user) {
            console.log('Telegram User:', user);
        }
    }

    toggleMining() {
        if (this.isMining) {
            this.stopMining();
        } else {
            this.startMining();
        }
    }

    startMining() {
        this.isMining = true;
        this.lastUpdate = Date.now();
        
        this.miningInterval = setInterval(() => {
            this.mineCoins();
        }, 1000);
        
        this.updateMiningUI();
        this.showNotification('⛏️ Mining gestartet!');
    }

    stopMining() {
        this.isMining = false;
        if (this.miningInterval) {
            clearInterval(this.miningInterval);
            this.miningInterval = null;
        }
        this.updateMiningUI();
        this.showNotification('🛑 Mining gestoppt');
    }

    mineCoins() {
        const now = Date.now();
        const timeDiff = (now - this.lastUpdate) / 1000; // in Sekunden
        const coinsMined = (timeDiff * this.hashrate) / 3600; // Coins pro Sekunde
        
        this.balance += coinsMined;
        this.lastUpdate = now;
        
        this.updateDisplay();
        this.updateProgressBar();
    }

    buyUpgrade(type) {
        const upgrade = this.upgrades[type];
        
        if (this.balance >= upgrade.cost) {
            this.balance -= upgrade.cost;
            upgrade.owned += 1;
            this.hashrate += upgrade.hashpower;
            
            // Preis erhöhen für nächsten Kauf
            upgrade.cost = Math.floor(upgrade.cost * 1.5);
            
            this.updateDisplay();
            this.showNotification(`✅ ${type.toUpperCase()} Upgrade gekauft! +${upgrade.hashpower} H/s`);
            this.saveProgress();
        } else {
            this.showNotification('❌ Nicht genug Coins für dieses Upgrade!');
        }
    }

    updateDisplay() {
        document.getElementById('balance').textContent = this.balance.toFixed(6);
        document.getElementById('hashrate').textContent = this.hashrate.toFixed(1);
        
        // Update Upgrade Preise
        for (const [type, upgrade] of Object.entries(this.upgrades)) {
            const element = document.querySelector(`.upgrade-card:nth-child(${this.getUpgradeIndex(type) + 1}) .price`);
            if (element) {
                element.textContent = Math.floor(upgrade.cost) + ' Coins';
            }
        }
    }

    updateMiningUI() {
        const button = document.getElementById('miningButton');
        const status = document.getElementById('miningStatus');
        
        if (this.isMining) {
            button.textContent = 'Mining Stoppen';
            button.classList.add('stop');
            status.textContent = 'Mining läuft...';
        } else {
            button.textContent = 'Mining Starten';
            button.classList.remove('stop');
            status.textContent = 'Bereit zum Starten';
        }
    }

    updateProgressBar() {
        const progress = document.getElementById('miningProgress');
        // Simuliere Mining-Fortschritt
        const progressPercent = (Date.now() % 5000) / 50;
        progress.style.width = progressPercent + '%';
    }

    getUpgradeIndex(type) {
        const types = ['gpu', 'asic', 'farm', 'quantum'];
        return types.indexOf(type);
    }

    showNotification(message) {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        notification.style.display = 'block';
        
        setTimeout(() => {
            notification.style.display = 'none';
        }, 3000);
    }

    // Local Storage für Fortschritt
    saveProgress() {
        const progress = {
            balance: this.balance,
            hashrate: this.hashrate,
            upgrades: this.upgrades,
            lastSave: Date.now()
        };
        localStorage.setItem('miningProgress', JSON.stringify(progress));
    }

    loadProgress() {
        const saved = localStorage.getItem('miningProgress');
        if (saved) {
            const progress = JSON.parse(saved);
            this.balance = progress.balance || 0;
            this.hashrate = progress.hashrate || 1.0;
            this.upgrades = progress.upgrades || this.upgrades;
            
            // Berechne passive Einnahmen basierend auf vergangener Zeit
            if (progress.lastSave) {
                const timePassed = (Date.now() - progress.lastSave) / 1000;
                const passiveEarnings = (timePassed * this.hashrate) / 3600;
                this.balance += passiveEarnings;
                
                if (passiveEarnings > 0) {
                    this.showNotification(`💤 Passive Einnahmen: +${passiveEarnings.toFixed(6)} Coins`);
                }
            }
        }
    }
}

// Globale Funktionen für HTML onclick Events
function toggleMining() {
    miningEngine.toggleMining();
}

function buyUpgrade(type) {
    miningEngine.buyUpgrade(type);
}

// App Initialisierung
const miningEngine = new MiningEngine();

// Telegram Main Button
const mainButton = tg.MainButton;
mainButton.setText("Mining Dashboard");
mainButton.show();

mainButton.onClick(() => {
    tg.showAlert(`Aktuelles Guthaben: ${miningEngine.balance.toFixed(6)} Coins`);
});

// Telegram Event Handler
tg.onEvent('viewportChanged', (event) => {
    console.log('Viewport changed:', event);
});

// Schließen Button für Telegram
tg.BackButton.show();
tg.BackButton.onClick(() => {
    tg.close();
});
