import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { format } from 'date-fns';
import { Card } from '@/components/ui/card';
import { CalendarCellData } from './CalendarCell';
import { ViewMode } from './FinancialCalendar';

interface PriceChartProps {
  data: CalendarCellData[];
  viewMode: ViewMode;
  symbol: string;
  selectedDate?: Date;
  onClose: () => void;
}

export const PriceChart = ({ data, viewMode, symbol, selectedDate, onClose }: PriceChartProps) => {
  // Filter and prepare chart data
  const chartData = data
    .filter(d => !d.isFutureWithoutData && d.close !== undefined)
    .map(d => ({
      date: d.date,
      price: d.close,
      high: d.high,
      low: d.low,
      open: d.open,
      volume: d.volume,
      performance: d.performance,
      volatility: d.volatility,
      formattedDate: format(d.date, viewMode === 'day' ? 'HH:mm' : viewMode === 'week' ? 'EEE' : 'MMM dd')
    }))
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  if (chartData.length === 0) {
    return (
      <Card className="p-6 bg-card border-border shadow-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Price Analysis</h3>
          <button 
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            ✕
          </button>
        </div>
        <p className="text-muted-foreground">No price data available for analysis.</p>
      </Card>
    );
  }

  const currentPrice = chartData[chartData.length - 1]?.price || 0;
  const priceChange = chartData.length > 1 ? 
    currentPrice - (chartData[0]?.price || 0) : 0;
  const priceChangePercent = chartData.length > 1 && chartData[0]?.price ? 
    (priceChange / chartData[0].price) * 100 : 0;

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-popover border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium">{label}</p>
          <div className="space-y-1 text-sm">
            <p className="text-primary">Price: ${data.price?.toLocaleString()}</p>
            {data.high && <p>High: ${data.high.toLocaleString()}</p>}
            {data.low && <p>Low: ${data.low.toLocaleString()}</p>}
            {data.performance !== undefined && (
              <p className={data.performance >= 0 ? 'text-gain' : 'text-loss'}>
                Change: {data.performance > 0 ? '+' : ''}{data.performance.toFixed(2)}%
              </p>
            )}
            {data.volatility && <p>Volatility: {data.volatility.toFixed(2)}%</p>}
            {data.volume && <p>Volume: {data.volume.toLocaleString()}</p>}
          </div>
        </div>
      );
    }
    return null;
  };

  const getChartTitle = () => {
    if (viewMode === 'day' && selectedDate) {
      return `Intraday Price Movement - ${format(selectedDate, 'MMMM dd, yyyy')}`;
    } else if (viewMode === 'week') {
      return `Weekly Price Trend`;
    } else {
      return `Monthly Price Chart`;
    }
  };

  const getYAxisDomain = () => {
    const prices = chartData.map(d => d.price || 0);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const padding = (max - min) * 0.05; // 5% padding
    return [Math.max(0, min - padding), max + padding];
  };

  return (
    <Card className="p-6 bg-card border-border shadow-card">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold">{getChartTitle()}</h3>
          <p className="text-sm text-muted-foreground">{symbol}</p>
        </div>
        <button 
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          ✕
        </button>
      </div>

      {/* Price Summary */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="text-center p-3 bg-muted/30 rounded-lg">
          <p className="text-sm text-muted-foreground">Current Price</p>
          <p className="text-lg font-semibold">${currentPrice.toLocaleString()}</p>
        </div>
        <div className="text-center p-3 bg-muted/30 rounded-lg">
          <p className="text-sm text-muted-foreground">Change</p>
          <p className={`text-lg font-semibold ${priceChange >= 0 ? 'text-gain' : 'text-loss'}`}>
            {priceChange >= 0 ? '+' : ''}${priceChange.toLocaleString()}
          </p>
        </div>
        <div className="text-center p-3 bg-muted/30 rounded-lg">
          <p className="text-sm text-muted-foreground">Change %</p>
          <p className={`text-lg font-semibold ${priceChangePercent >= 0 ? 'text-gain' : 'text-loss'}`}>
            {priceChangePercent >= 0 ? '+' : ''}{priceChangePercent.toFixed(2)}%
          </p>
        </div>
      </div>

      {/* Price Chart */}
      <div className="h-80 mb-6">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted-foreground))" opacity={0.3} />
            <XAxis 
              dataKey="formattedDate" 
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
            />
            <YAxis 
              domain={getYAxisDomain()}
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickFormatter={(value) => `$${value.toLocaleString()}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="price"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              fill="url(#priceGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Volume Chart */}
      {chartData.some(d => d.volume) && (
        <div className="h-32">
          <h4 className="text-sm font-medium mb-2 text-muted-foreground">Trading Volume</h4>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="volumeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--muted-foreground))" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(var(--muted-foreground))" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted-foreground))" opacity={0.2} />
              <XAxis 
                dataKey="formattedDate" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={10}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={10}
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
              />
              <Tooltip 
                formatter={(value: any) => [`${value?.toLocaleString()}`, 'Volume']}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--popover))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
              />
              <Area
                type="monotone"
                dataKey="volume"
                stroke="hsl(var(--muted-foreground))"
                strokeWidth={1}
                fill="url(#volumeGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Chart Analysis */}
      <div className="mt-6 p-4 bg-muted/20 rounded-lg">
        <h4 className="text-sm font-semibold mb-2">Technical Analysis</h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Trend Direction:</p>
            <p className={priceChangePercent >= 0 ? 'text-gain font-medium' : 'text-loss font-medium'}>
              {priceChangePercent > 5 ? 'Strong Bullish' : 
               priceChangePercent > 0 ? 'Bullish' :
               priceChangePercent < -5 ? 'Strong Bearish' : 'Bearish'}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Volatility Level:</p>
            <p className="font-medium">
              {chartData.length > 0 && chartData[chartData.length - 1]?.volatility ? 
                chartData[chartData.length - 1].volatility! < 15 ? 'Low' :
                chartData[chartData.length - 1].volatility! < 30 ? 'Medium' : 'High'
                : 'N/A'}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Support Level:</p>
            <p className="font-medium">
              ${Math.min(...chartData.map(d => d.low || d.price || 0)).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Resistance Level:</p>
            <p className="font-medium">
              ${Math.max(...chartData.map(d => d.high || d.price || 0)).toLocaleString()}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
};