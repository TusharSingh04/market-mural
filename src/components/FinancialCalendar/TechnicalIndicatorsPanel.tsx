import { useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { TrendingUp, TrendingDown, Activity, BarChart3, Minus } from 'lucide-react';
import { 
  calculateSMA, 
  calculateEMA, 
  calculateRSI, 
  calculateMACD,
  calculateBollingerBands,
  calculateATR,
  interpretRSI,
  interpretMACD,
  PriceData,
  calculateSupportResistance
} from '@/services/technicalIndicators';
import { cn } from '@/lib/utils';

interface TechnicalIndicatorsPanelProps {
  priceData: PriceData[];
  currentPrice: number;
  symbol: string;
  onClose?: () => void;
}

export const TechnicalIndicatorsPanel = ({ 
  priceData, 
  currentPrice, 
  symbol,
  onClose 
}: TechnicalIndicatorsPanelProps) => {
  // Calculate all indicators
  const indicators = useMemo(() => {
    if (priceData.length < 30) return null;

    const sma20 = calculateSMA(priceData, 20);
    const sma50 = calculateSMA(priceData, 50);
    const ema12 = calculateEMA(priceData, 12);
    const ema26 = calculateEMA(priceData, 26);
    const rsi = calculateRSI(priceData, 14);
    const macd = calculateMACD(priceData, 12, 26, 9);
    const bollinger = calculateBollingerBands(priceData, 20, 2);
    const atr = calculateATR(priceData, 14);
    const supportResistance = calculateSupportResistance(priceData, 30);

    return {
      sma20: sma20[sma20.length - 1]?.value,
      sma50: sma50[sma50.length - 1]?.value,
      ema12: ema12[ema12.length - 1]?.value,
      ema26: ema26[ema26.length - 1]?.value,
      rsi: rsi[rsi.length - 1]?.value,
      macd: macd[macd.length - 1],
      bollinger: bollinger[bollinger.length - 1],
      atr: atr[atr.length - 1]?.value,
      supportResistance
    };
  }, [priceData]);

  if (!indicators) {
    return (
      <Card className="p-6 bg-card border-border shadow-card">
        <div className="text-center text-muted-foreground py-8">
          <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p>Not enough data for technical analysis</p>
          <p className="text-xs mt-1">Need at least 30 data points</p>
        </div>
      </Card>
    );
  }

  const rsiInterpretation = indicators.rsi ? interpretRSI(indicators.rsi) : null;
  const macdInterpretation = indicators.macd 
    ? interpretMACD(indicators.macd.macd, indicators.macd.signal, indicators.macd.histogram)
    : null;

  // Trend analysis based on moving averages
  const getTrendSignal = () => {
    if (!indicators.sma20 || !indicators.sma50) return null;
    
    const priceVsSma20 = currentPrice > indicators.sma20;
    const priceVsSma50 = currentPrice > indicators.sma50;
    const sma20VsSma50 = indicators.sma20 > indicators.sma50;

    if (priceVsSma20 && priceVsSma50 && sma20VsSma50) {
      return { signal: 'Strong Uptrend', color: 'text-gain', icon: TrendingUp };
    } else if (!priceVsSma20 && !priceVsSma50 && !sma20VsSma50) {
      return { signal: 'Strong Downtrend', color: 'text-loss', icon: TrendingDown };
    } else if (priceVsSma20 || sma20VsSma50) {
      return { signal: 'Moderate Bullish', color: 'text-gain', icon: TrendingUp };
    } else {
      return { signal: 'Moderate Bearish', color: 'text-loss', icon: TrendingDown };
    }
  };

  const trendSignal = getTrendSignal();

  return (
    <Card className="p-6 bg-card border-border shadow-card w-80">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-primary" />
          <h3 className="font-semibold">Technical Analysis</h3>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            ✕
          </button>
        )}
      </div>

      <Badge variant="outline" className="mb-4">{symbol}</Badge>

      {/* Trend Overview */}
      {trendSignal && (
        <div className="mb-4 p-3 bg-muted/30 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Overall Trend</span>
            <div className={cn("flex items-center gap-1", trendSignal.color)}>
              <trendSignal.icon className="w-4 h-4" />
              <span className="text-sm font-semibold">{trendSignal.signal}</span>
            </div>
          </div>
        </div>
      )}

      <Separator className="my-4" />

      {/* Moving Averages */}
      <div className="space-y-3 mb-4">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Moving Averages
        </h4>
        
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span>SMA (20)</span>
            <div className="flex items-center gap-2">
              <span className="font-mono">${indicators.sma20?.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
              {currentPrice > (indicators.sma20 || 0) ? (
                <Badge variant="outline" className="text-gain text-xs">Above</Badge>
              ) : (
                <Badge variant="outline" className="text-loss text-xs">Below</Badge>
              )}
            </div>
          </div>
          
          <div className="flex items-center justify-between text-sm">
            <span>SMA (50)</span>
            <div className="flex items-center gap-2">
              <span className="font-mono">${indicators.sma50?.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
              {currentPrice > (indicators.sma50 || 0) ? (
                <Badge variant="outline" className="text-gain text-xs">Above</Badge>
              ) : (
                <Badge variant="outline" className="text-loss text-xs">Below</Badge>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span>EMA (12)</span>
            <span className="font-mono">${indicators.ema12?.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span>EMA (26)</span>
            <span className="font-mono">${indicators.ema26?.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
          </div>
        </div>
      </div>

      <Separator className="my-4" />

      {/* RSI */}
      <div className="space-y-3 mb-4">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          RSI (14)
        </h4>
        
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold">{indicators.rsi?.toFixed(1)}</span>
            {rsiInterpretation && (
              <Badge variant="outline" className={rsiInterpretation.color}>
                {rsiInterpretation.signal}
              </Badge>
            )}
          </div>
          
          <div className="relative">
            <Progress value={indicators.rsi} className="h-2" />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>0</span>
              <span className="text-loss">30</span>
              <span>50</span>
              <span className="text-gain">70</span>
              <span>100</span>
            </div>
          </div>
          
          {rsiInterpretation && (
            <p className="text-xs text-muted-foreground">{rsiInterpretation.strength}</p>
          )}
        </div>
      </div>

      <Separator className="my-4" />

      {/* MACD */}
      {indicators.macd && (
        <div className="space-y-3 mb-4">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            MACD (12, 26, 9)
          </h4>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>MACD Line</span>
              <span className={cn("font-mono", indicators.macd.macd >= 0 ? 'text-gain' : 'text-loss')}>
                {indicators.macd.macd.toFixed(2)}
              </span>
            </div>
            
            <div className="flex items-center justify-between text-sm">
              <span>Signal Line</span>
              <span className="font-mono">{indicators.macd.signal.toFixed(2)}</span>
            </div>
            
            <div className="flex items-center justify-between text-sm">
              <span>Histogram</span>
              <span className={cn("font-mono", indicators.macd.histogram >= 0 ? 'text-gain' : 'text-loss')}>
                {indicators.macd.histogram.toFixed(2)}
              </span>
            </div>

            {macdInterpretation && (
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="outline" className={macdInterpretation.color}>
                  {macdInterpretation.signal}
                </Badge>
                <span className="text-xs text-muted-foreground">{macdInterpretation.strength}</span>
              </div>
            )}
          </div>
        </div>
      )}

      <Separator className="my-4" />

      {/* Bollinger Bands */}
      {indicators.bollinger && (
        <div className="space-y-3 mb-4">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Bollinger Bands (20, 2)
          </h4>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Upper Band</span>
              <span className="font-mono">${indicators.bollinger.upper.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
            </div>
            
            <div className="flex items-center justify-between text-sm">
              <span>Middle Band</span>
              <span className="font-mono">${indicators.bollinger.middle.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
            </div>
            
            <div className="flex items-center justify-between text-sm">
              <span>Lower Band</span>
              <span className="font-mono">${indicators.bollinger.lower.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
            </div>

            {/* Position indicator */}
            <div className="mt-2 p-2 bg-muted/30 rounded text-xs">
              {currentPrice >= indicators.bollinger.upper && (
                <span className="text-loss">Price at upper band - Potential overbought</span>
              )}
              {currentPrice <= indicators.bollinger.lower && (
                <span className="text-gain">Price at lower band - Potential oversold</span>
              )}
              {currentPrice > indicators.bollinger.lower && currentPrice < indicators.bollinger.upper && (
                <span className="text-muted-foreground">Price within bands - Normal volatility</span>
              )}
            </div>
          </div>
        </div>
      )}

      <Separator className="my-4" />

      {/* ATR */}
      {indicators.atr && (
        <div className="space-y-3 mb-4">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            ATR (14) - Volatility
          </h4>
          
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold">${indicators.atr.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
            <span className="text-xs text-muted-foreground">
              {((indicators.atr / currentPrice) * 100).toFixed(2)}% of price
            </span>
          </div>
        </div>
      )}

      <Separator className="my-4" />

      {/* Support & Resistance */}
      {indicators.supportResistance && (
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Support & Resistance
          </h4>
          
          <div className="space-y-2">
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground">Resistance Levels</span>
              {indicators.supportResistance.resistance.slice(0, 3).map((level, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-loss">R{i + 1}</span>
                  <span className="font-mono">${level.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                </div>
              ))}
            </div>
            
            <div className="space-y-1 mt-2">
              <span className="text-xs text-muted-foreground">Support Levels</span>
              {indicators.supportResistance.support.slice(0, 3).map((level, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-gain">S{i + 1}</span>
                  <span className="font-mono">${level.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};
