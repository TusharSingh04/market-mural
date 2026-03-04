import { useState, useEffect } from 'react';
import { Bell, BellRing, Plus, Trash2, RefreshCw, ChevronUp, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { priceAlertService, PriceAlert } from '@/services/priceAlerts';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface PriceAlertsProps {
  symbol: string;
  currentPrice: number;
  onAlertTriggered?: (alert: PriceAlert) => void;
}

export const PriceAlerts = ({ symbol, currentPrice, onAlertTriggered }: PriceAlertsProps) => {
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [targetPrice, setTargetPrice] = useState('');
  const [condition, setCondition] = useState<'above' | 'below'>('above');
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  // Load alerts and check notification permission
  useEffect(() => {
    setAlerts(priceAlertService.getAlerts());
    setNotificationsEnabled(Notification.permission === 'granted');

    // Set up callback for triggered alerts
    priceAlertService.setAlertCallback((alert) => {
      setAlerts(priceAlertService.getAlerts());
      onAlertTriggered?.(alert);
    });
  }, [onAlertTriggered]);

  // Check alerts when price changes
  useEffect(() => {
    const priceMap = new Map([[symbol, currentPrice]]);
    const triggered = priceAlertService.checkAlerts(priceMap);
    
    if (triggered.length > 0) {
      setAlerts(priceAlertService.getAlerts());
    }
  }, [symbol, currentPrice]);

  const handleEnableNotifications = async () => {
    const granted = await priceAlertService.requestNotificationPermission();
    setNotificationsEnabled(granted);
  };

  const handleCreateAlert = () => {
    const price = parseFloat(targetPrice);
    if (isNaN(price) || price <= 0) return;

    priceAlertService.createAlert(symbol, price, condition);
    setAlerts(priceAlertService.getAlerts());
    setTargetPrice('');
    setIsDialogOpen(false);
  };

  const handleDeleteAlert = (id: string) => {
    priceAlertService.removeAlert(id);
    setAlerts(priceAlertService.getAlerts());
  };

  const handleResetAlert = (id: string) => {
    priceAlertService.resetAlert(id);
    setAlerts(priceAlertService.getAlerts());
  };

  const activeAlerts = alerts.filter(a => !a.triggered && a.symbol === symbol);
  const triggeredAlerts = alerts.filter(a => a.triggered && a.symbol === symbol);
  const otherAlerts = alerts.filter(a => a.symbol !== symbol);

  return (
    <Card className="p-4 bg-card border-border shadow-card">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-primary" />
          <h3 className="font-semibold">Price Alerts</h3>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <Plus className="w-4 h-4 mr-1" />
              Add Alert
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Price Alert</DialogTitle>
              <DialogDescription>
                Get notified when {symbol} reaches your target price.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-2 p-3 bg-muted/30 rounded-lg">
                <span className="text-sm text-muted-foreground">Current Price:</span>
                <span className="font-semibold">${currentPrice.toLocaleString()}</span>
              </div>

              <div className="space-y-2">
                <Label>Alert Condition</Label>
                <Select value={condition} onValueChange={(v) => setCondition(v as 'above' | 'below')}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="above">
                      <div className="flex items-center gap-2">
                        <ChevronUp className="w-4 h-4 text-gain" />
                        Price goes above
                      </div>
                    </SelectItem>
                    <SelectItem value="below">
                      <div className="flex items-center gap-2">
                        <ChevronDown className="w-4 h-4 text-loss" />
                        Price goes below
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Target Price ($)</Label>
                <Input
                  type="number"
                  placeholder="Enter target price"
                  value={targetPrice}
                  onChange={(e) => setTargetPrice(e.target.value)}
                  min="0"
                  step="0.01"
                />
              </div>

              {/* Quick set buttons */}
              <div className="flex flex-wrap gap-2">
                <span className="text-xs text-muted-foreground w-full">Quick set:</span>
                {[1, 2, 5, 10].map(percent => (
                  <Button
                    key={percent}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const multiplier = condition === 'above' ? 1 + percent/100 : 1 - percent/100;
                      setTargetPrice((currentPrice * multiplier).toFixed(2));
                    }}
                  >
                    {condition === 'above' ? '+' : '-'}{percent}%
                  </Button>
                ))}
              </div>

              {!notificationsEnabled && (
                <div className="p-3 bg-warning/10 border border-warning/20 rounded-lg">
                  <p className="text-sm text-warning mb-2">
                    Enable browser notifications to receive alerts.
                  </p>
                  <Button variant="outline" size="sm" onClick={handleEnableNotifications}>
                    <BellRing className="w-4 h-4 mr-2" />
                    Enable Notifications
                  </Button>
                </div>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateAlert} disabled={!targetPrice || parseFloat(targetPrice) <= 0}>
                Create Alert
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Notification Status */}
      <div className="flex items-center justify-between mb-4 p-2 bg-muted/30 rounded-lg">
        <span className="text-sm">Browser Notifications</span>
        <div className="flex items-center gap-2">
          {notificationsEnabled ? (
            <Badge variant="outline" className="text-gain">Enabled</Badge>
          ) : (
            <Button variant="ghost" size="sm" onClick={handleEnableNotifications}>
              Enable
            </Button>
          )}
        </div>
      </div>

      <Separator className="my-4" />

      {/* Active Alerts for Current Symbol */}
      {activeAlerts.length > 0 && (
        <div className="space-y-3 mb-4">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Active Alerts ({activeAlerts.length})
          </h4>
          
          {activeAlerts.map(alert => (
            <AlertItem
              key={alert.id}
              alert={alert}
              currentPrice={currentPrice}
              onDelete={handleDeleteAlert}
              onReset={handleResetAlert}
            />
          ))}
        </div>
      )}

      {/* Triggered Alerts */}
      {triggeredAlerts.length > 0 && (
        <div className="space-y-3 mb-4">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Triggered ({triggeredAlerts.length})
          </h4>
          
          {triggeredAlerts.map(alert => (
            <AlertItem
              key={alert.id}
              alert={alert}
              currentPrice={currentPrice}
              onDelete={handleDeleteAlert}
              onReset={handleResetAlert}
            />
          ))}
        </div>
      )}

      {/* Other Symbol Alerts */}
      {otherAlerts.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Other Symbols ({otherAlerts.length})
          </h4>
          
          {otherAlerts.slice(0, 3).map(alert => (
            <AlertItem
              key={alert.id}
              alert={alert}
              onDelete={handleDeleteAlert}
              onReset={handleResetAlert}
            />
          ))}
          {otherAlerts.length > 3 && (
            <p className="text-xs text-muted-foreground">
              +{otherAlerts.length - 3} more alerts
            </p>
          )}
        </div>
      )}

      {/* Empty State */}
      {alerts.length === 0 && (
        <div className="text-center py-6 text-muted-foreground">
          <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No price alerts set</p>
          <p className="text-xs mt-1">Create an alert to get notified of price movements</p>
        </div>
      )}
    </Card>
  );
};

// Alert Item Component
interface AlertItemProps {
  alert: PriceAlert;
  currentPrice?: number;
  onDelete: (id: string) => void;
  onReset: (id: string) => void;
}

const AlertItem = ({ alert, currentPrice, onDelete, onReset }: AlertItemProps) => {
  const isTriggered = alert.triggered;
  const progress = currentPrice ? 
    Math.min(100, Math.abs((currentPrice - alert.targetPrice) / alert.targetPrice * 100)) : 0;

  return (
    <div className={cn(
      "p-3 rounded-lg border",
      isTriggered ? "bg-gain/5 border-gain/20" : "bg-muted/30 border-border"
    )}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {alert.condition === 'above' ? (
            <ChevronUp className={cn("w-4 h-4", isTriggered ? "text-gain" : "text-muted-foreground")} />
          ) : (
            <ChevronDown className={cn("w-4 h-4", isTriggered ? "text-gain" : "text-muted-foreground")} />
          )}
          <span className="font-mono font-semibold">
            ${alert.targetPrice.toLocaleString()}
          </span>
          <Badge variant="outline" className="text-xs">
            {alert.symbol}
          </Badge>
        </div>
        
        <div className="flex items-center gap-1">
          {isTriggered && (
            <Button variant="ghost" size="sm" onClick={() => onReset(alert.id)}>
              <RefreshCw className="w-3 h-3" />
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={() => onDelete(alert.id)}>
            <Trash2 className="w-3 h-3 text-destructive" />
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {alert.condition === 'above' ? 'Above' : 'Below'} target
        </span>
        {isTriggered ? (
          <span className="text-gain">
            Triggered {alert.triggeredAt && format(alert.triggeredAt, 'MMM dd, HH:mm')}
          </span>
        ) : (
          <span>
            Created {format(alert.createdAt, 'MMM dd, HH:mm')}
          </span>
        )}
      </div>

      {/* Progress indicator for active alerts */}
      {!isTriggered && currentPrice && (
        <div className="mt-2">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-muted-foreground">
              Distance: {((alert.targetPrice - currentPrice) / currentPrice * 100).toFixed(2)}%
            </span>
          </div>
          <div className="h-1 bg-muted rounded-full overflow-hidden">
            <div 
              className={cn(
                "h-full transition-all",
                alert.condition === 'above' ? "bg-gain" : "bg-loss"
              )}
              style={{ width: `${Math.max(5, 100 - progress)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
