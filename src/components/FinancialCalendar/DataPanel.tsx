import { useState, useEffect } from 'react';
import { X, TrendingUp, TrendingDown, Activity, DollarSign, BarChart3, Download, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { CalendarCellData } from './CalendarCell';
import { cn } from '@/lib/utils';
import { binanceApi, OrderBookData } from '@/services/binanceApi';

interface DataPanelProps {
  data: CalendarCellData;
  symbol: string;
  onClose: () => void;
}

export const DataPanel = ({ data, symbol, onClose }: DataPanelProps) => {
  const [orderBook, setOrderBook] = useState<OrderBookData | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const fetchOrderBook = async () => {
      try {
        const book = await binanceApi.getOrderBook(symbol, 10);
        setOrderBook(book);
      } catch (error) {
        console.error('Error fetching order book:', error);
      }
    };

    fetchOrderBook();
  }, [symbol]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${value > 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  const getPerformanceColor = (performance?: number) => {
    if (!performance) return 'text-neutral';
    return performance > 0 ? 'text-gain' : 'text-loss';
  };

  const getVolatilityLevel = (volatility?: number) => {
    if (!volatility) return { level: 'Unknown', color: 'text-neutral' };
    if (volatility < 10) return { level: 'Low', color: 'text-gain' };
    if (volatility < 20) return { level: 'Moderate', color: 'text-warning' };
    if (volatility < 35) return { level: 'High', color: 'text-loss' };
    return { level: 'Extreme', color: 'text-destructive' };
  };

  const volatilityInfo = getVolatilityLevel(data.volatility);

  return (
    <Card className={cn(
      "w-80 p-6 bg-card border-border shadow-card transition-all duration-300",
      isExpanded && "w-96"
    )}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary" />
          <h3 className="font-semibold">Market Analysis</h3>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            <Eye className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Date & Symbol */}
      <div className="mb-4">
        <div className="text-lg font-semibold">
          {data.date.toLocaleDateString('en-US', { 
            weekday: 'long',
            month: 'long', 
            day: 'numeric',
            year: 'numeric'
          })}
        </div>
        <Badge variant="outline" className="mt-1">
          {symbol}
        </Badge>
      </div>

      <Separator className="my-4" />

      {/* Performance Metrics */}
      <div className="space-y-4">
        {/* Price Performance */}
        {data.performance !== undefined && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Performance</span>
              <div className={cn(
                "flex items-center gap-1 font-semibold",
                getPerformanceColor(data.performance)
              )}>
                {data.performance > 0 ? (
                  <TrendingUp className="w-4 h-4" />
                ) : data.performance < 0 ? (
                  <TrendingDown className="w-4 h-4" />
                ) : null}
                <span>{formatPercent(data.performance)}</span>
              </div>
            </div>
          </div>
        )}

        {/* Volatility */}
        {data.volatility !== undefined && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Volatility</span>
              <div className="flex items-center gap-2">
                <span className={volatilityInfo.color}>
                  {volatilityInfo.level}
                </span>
                <span className="text-sm text-muted-foreground">
                  {data.volatility.toFixed(1)}%
                </span>
              </div>
            </div>
            <Progress
              value={Math.min(100, (data.volatility / 50) * 100)}
              className="h-2"
            />
          </div>
        )}

        {/* Volume */}
        {data.volume !== undefined && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Volume</span>
            </div>
            <span className="text-sm">
              {data.volume.toLocaleString()}
            </span>
          </div>
        )}

        {/* Price Range */}
        {data.high !== undefined && data.low !== undefined && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Price Range</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Low:</span>
              <span>{formatCurrency(data.low)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">High:</span>
              <span>{formatCurrency(data.high)}</span>
            </div>
          </div>
        )}

        {/* Liquidity */}
        {data.liquidity !== undefined && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Liquidity</span>
            </div>
            <span className="text-sm">
              {formatCurrency(data.liquidity)}
            </span>
          </div>
        )}
      </div>

      {/* Order Book (if expanded) */}
      {isExpanded && orderBook && (
        <>
          <Separator className="my-4" />
          <div className="space-y-3">
            <h4 className="font-medium text-sm">Order Book</h4>
            
            {/* Asks */}
            <div className="space-y-1">
              <div className="text-xs text-muted-foreground">Asks (Sell Orders)</div>
              {orderBook.asks.slice(0, 5).map(([price, quantity], index) => (
                <div key={index} className="flex justify-between text-xs">
                  <span className="text-loss">{parseFloat(price).toFixed(2)}</span>
                  <span className="text-muted-foreground">{parseFloat(quantity).toFixed(6)}</span>
                </div>
              ))}
            </div>

            {/* Bids */}
            <div className="space-y-1">
              <div className="text-xs text-muted-foreground">Bids (Buy Orders)</div>
              {orderBook.bids.slice(0, 5).map(([price, quantity], index) => (
                <div key={index} className="flex justify-between text-xs">
                  <span className="text-gain">{parseFloat(price).toFixed(2)}</span>
                  <span className="text-muted-foreground">{parseFloat(quantity).toFixed(6)}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Actions */}
      <div className="flex gap-2 mt-6">
        <Button variant="outline" size="sm" className="flex-1">
          <Download className="w-4 h-4 mr-1" />
          Export
        </Button>
        <Button variant="outline" size="sm" className="flex-1">
          <Activity className="w-4 h-4 mr-1" />
          Analyze
        </Button>
      </div>
    </Card>
  );
};