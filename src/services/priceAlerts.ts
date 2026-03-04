// Price Alert Service
// Manages price alerts with browser notification support

export interface PriceAlert {
  id: string;
  symbol: string;
  targetPrice: number;
  condition: 'above' | 'below';
  createdAt: Date;
  triggered: boolean;
  triggeredAt?: Date;
  notified: boolean;
}

const STORAGE_KEY = 'market-mural-price-alerts';

class PriceAlertService {
  private alerts: PriceAlert[] = [];
  private checkInterval: NodeJS.Timeout | null = null;
  private onAlertTriggered: ((alert: PriceAlert) => void) | null = null;

  constructor() {
    this.loadAlerts();
  }

  // Load alerts from localStorage
  private loadAlerts(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        this.alerts = parsed.map((alert: any) => ({
          ...alert,
          createdAt: new Date(alert.createdAt),
          triggeredAt: alert.triggeredAt ? new Date(alert.triggeredAt) : undefined
        }));
      }
    } catch (error) {
      console.error('Error loading alerts:', error);
      this.alerts = [];
    }
  }

  // Save alerts to localStorage
  private saveAlerts(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.alerts));
    } catch (error) {
      console.error('Error saving alerts:', error);
    }
  }

  // Generate unique ID
  private generateId(): string {
    return `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // Request notification permission
  async requestNotificationPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('Notifications not supported');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  }

  // Show browser notification
  private showNotification(alert: PriceAlert, currentPrice: number): void {
    if (Notification.permission !== 'granted') return;

    const direction = alert.condition === 'above' ? 'risen above' : 'fallen below';
    const title = `Price Alert: ${alert.symbol}`;
    const body = `${alert.symbol} has ${direction} $${alert.targetPrice.toLocaleString()}. Current price: $${currentPrice.toLocaleString()}`;

    const notification = new Notification(title, {
      body,
      icon: '/favicon.ico',
      tag: alert.id,
      requireInteraction: true
    });

    notification.onclick = () => {
      window.focus();
      notification.close();
    };

    // Auto-close after 10 seconds
    setTimeout(() => notification.close(), 10000);
  }

  // Create a new alert
  createAlert(symbol: string, targetPrice: number, condition: 'above' | 'below'): PriceAlert {
    const alert: PriceAlert = {
      id: this.generateId(),
      symbol,
      targetPrice,
      condition,
      createdAt: new Date(),
      triggered: false,
      notified: false
    };

    this.alerts.push(alert);
    this.saveAlerts();
    return alert;
  }

  // Remove an alert
  removeAlert(id: string): void {
    this.alerts = this.alerts.filter(a => a.id !== id);
    this.saveAlerts();
  }

  // Get all alerts
  getAlerts(): PriceAlert[] {
    return [...this.alerts];
  }

  // Get alerts for a specific symbol
  getAlertsForSymbol(symbol: string): PriceAlert[] {
    return this.alerts.filter(a => a.symbol === symbol);
  }

  // Get active (non-triggered) alerts
  getActiveAlerts(): PriceAlert[] {
    return this.alerts.filter(a => !a.triggered);
  }

  // Check if an alert should be triggered
  checkAlert(alert: PriceAlert, currentPrice: number): boolean {
    if (alert.triggered) return false;

    const shouldTrigger = 
      (alert.condition === 'above' && currentPrice >= alert.targetPrice) ||
      (alert.condition === 'below' && currentPrice <= alert.targetPrice);

    return shouldTrigger;
  }

  // Check all alerts against current prices
  checkAlerts(priceMap: Map<string, number>): PriceAlert[] {
    const triggeredAlerts: PriceAlert[] = [];

    this.alerts.forEach(alert => {
      if (alert.triggered) return;

      const currentPrice = priceMap.get(alert.symbol);
      if (!currentPrice) return;

      if (this.checkAlert(alert, currentPrice)) {
        alert.triggered = true;
        alert.triggeredAt = new Date();
        triggeredAlerts.push(alert);

        // Show notification if not already notified
        if (!alert.notified) {
          this.showNotification(alert, currentPrice);
          alert.notified = true;
        }

        // Call callback if set
        if (this.onAlertTriggered) {
          this.onAlertTriggered(alert);
        }
      }
    });

    if (triggeredAlerts.length > 0) {
      this.saveAlerts();
    }

    return triggeredAlerts;
  }

  // Set callback for when an alert is triggered
  setAlertCallback(callback: (alert: PriceAlert) => void): void {
    this.onAlertTriggered = callback;
  }

  // Clear all alerts
  clearAllAlerts(): void {
    this.alerts = [];
    this.saveAlerts();
  }

  // Clear triggered alerts
  clearTriggeredAlerts(): void {
    this.alerts = this.alerts.filter(a => !a.triggered);
    this.saveAlerts();
  }

  // Reset a triggered alert
  resetAlert(id: string): void {
    const alert = this.alerts.find(a => a.id === id);
    if (alert) {
      alert.triggered = false;
      alert.triggeredAt = undefined;
      alert.notified = false;
      this.saveAlerts();
    }
  }

  // Start periodic price checking (if using real-time data)
  startPriceChecking(fetchPrices: () => Promise<Map<string, number>>, intervalMs: number = 30000): void {
    this.stopPriceChecking();
    
    this.checkInterval = setInterval(async () => {
      try {
        const prices = await fetchPrices();
        this.checkAlerts(prices);
      } catch (error) {
        console.error('Error checking prices:', error);
      }
    }, intervalMs);
  }

  // Stop periodic price checking
  stopPriceChecking(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }
}

// Singleton instance
export const priceAlertService = new PriceAlertService();
