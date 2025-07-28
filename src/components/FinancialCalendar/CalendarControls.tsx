import { useState } from 'react';
import { Settings, Palette, Download, Filter, Calendar, BarChart3, TrendingUp, ChevronUp } from 'lucide-react';
import { ReportGenerator, ReportData } from './ReportGenerator';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';

interface FilterState {
  showVolatility: boolean;
  showLiquidity: boolean;
  showPerformance: boolean;
  volatilityThreshold: number;
  colorScheme: string;
}

interface CalendarControlsProps {
  symbol: string;
  onSymbolChange: (symbol: string) => void;
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  reportData?: ReportData;
  onShowReport: () => void;
  onShowChart: () => void;
  className?: string;
}

const CRYPTO_SYMBOLS = [
  { value: 'BTCUSDT', label: 'Bitcoin (BTC)', icon: '₿' },
  { value: 'ETHUSDT', label: 'Ethereum (ETH)', icon: 'Ξ' },
  { value: 'BNBUSDT', label: 'Binance Coin (BNB)', icon: '🔸' },
  { value: 'ADAUSDT', label: 'Cardano (ADA)', icon: '₳' },
  { value: 'SOLUSDT', label: 'Solana (SOL)', icon: '◎' },
  { value: 'XRPUSDT', label: 'Ripple (XRP)', icon: '⚡' },
  { value: 'DOTUSDT', label: 'Polkadot (DOT)', icon: '●' },
  { value: 'AVAXUSDT', label: 'Avalanche (AVAX)', icon: '🔺' }
];

export const CalendarControls = ({ symbol, onSymbolChange, filters, onFiltersChange, reportData, onShowReport, onShowChart, className }: CalendarControlsProps) => {
  const [showFilters, setShowFilters] = useState(false);

  const currentSymbolInfo = CRYPTO_SYMBOLS.find(s => s.value === symbol);

  const handleExport = async () => {
    if (!reportData) {
      console.warn('No report data available for export');
      return;
    }
    
    try {
      await ReportGenerator.exportToPDF(reportData, 'financial-calendar');
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const handleGenerateReport = () => {
    onShowReport();
  };

  const handleAnalyze = () => {
    onShowChart();
  };

  return (
    <Card className={`p-4 bg-card border-border shadow-card ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-primary" />
          <h3 className="font-semibold">Controls</h3>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter className="w-4 h-4" />
        </Button>
      </div>

      {/* Symbol Selection */}
      <div className="space-y-3">
        <Label className="text-sm font-medium">Trading Pair</Label>
        <Select value={symbol} onValueChange={onSymbolChange}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select trading pair">
              {currentSymbolInfo && (
                <div className="flex items-center gap-2">
                  <span>{currentSymbolInfo.icon}</span>
                  <span>{currentSymbolInfo.label}</span>
                </div>
              )}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {CRYPTO_SYMBOLS.map((symbolInfo) => (
              <SelectItem key={symbolInfo.value} value={symbolInfo.value}>
                <div className="flex items-center gap-2">
                  <span>{symbolInfo.icon}</span>
                  <span>{symbolInfo.label}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Quick Stats */}
      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Current Symbol:</span>
          <Badge variant="outline">{symbol}</Badge>
        </div>
      </div>

      {/* Expanded Filters */}
      {showFilters && (
        <>
          <Separator className="my-4" />
          
          <div className="space-y-4">
            <h4 className="font-medium text-sm">Display Options</h4>
            
            {/* Data Layer Toggles */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="volatility-toggle" className="text-sm">
                  Volatility Heatmap
                </Label>
                <Switch
                  id="volatility-toggle"
                  checked={filters.showVolatility}
                  onCheckedChange={(checked) => 
                    onFiltersChange({ ...filters, showVolatility: checked })
                  }
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="liquidity-toggle" className="text-sm">
                  Liquidity Indicators
                </Label>
                <Switch
                  id="liquidity-toggle"
                  checked={filters.showLiquidity}
                  onCheckedChange={(checked) => 
                    onFiltersChange({ ...filters, showLiquidity: checked })
                  }
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label htmlFor="performance-toggle" className="text-sm">
                  Performance Metrics
                </Label>
                <Switch
                  id="performance-toggle"
                  checked={filters.showPerformance}
                  onCheckedChange={(checked) => 
                    onFiltersChange({ ...filters, showPerformance: checked })
                  }
                />
              </div>
            </div>

            {/* Color Scheme */}
            <div className="space-y-2">
              <Label className="text-sm">Color Scheme</Label>
              <Select value={filters.colorScheme} onValueChange={(value) => 
                onFiltersChange({ ...filters, colorScheme: value })
              }>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Default</SelectItem>
                  <SelectItem value="high-contrast">High Contrast</SelectItem>
                  <SelectItem value="colorblind">Colorblind Friendly</SelectItem>
                  <SelectItem value="dark">Dark Theme</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </>
      )}

      {/* Action Buttons */}
      <div className="space-y-2 mt-6">
        <Button variant="outline" size="sm" onClick={handleExport} className="w-full">
          <Download className="w-4 h-4 mr-2" />
          Export PDF
        </Button>
        <Button variant="outline" size="sm" onClick={handleGenerateReport} className="w-full">
          <BarChart3 className="w-4 h-4 mr-2" />
          Generate Report
        </Button>
        <Button variant="outline" size="sm" onClick={handleAnalyze} className="w-full">
          <TrendingUp className="w-4 h-4 mr-2" />
          Analyze Trends
        </Button>
      </div>

      {/* Enhanced Legend */}
      <div className="mt-6 space-y-3">
        <h4 className="font-medium text-sm">Legend</h4>
        <div className="space-y-2 text-xs">
          <div className="space-y-1">
            <p className="font-medium text-muted-foreground">Performance</p>
            <div className="flex items-center gap-2">
              <ChevronUp className="w-3 h-3 text-gain" />
              <span>Positive Returns</span>
            </div>
            <div className="flex items-center gap-2">
              <ChevronUp className="w-3 h-3 text-loss rotate-180" />
              <span>Negative Returns</span>
            </div>
          </div>
          <div className="space-y-1">
            <p className="font-medium text-muted-foreground">Volatility</p>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-volatility-low rounded-full" />
              <span>Low (&lt;10%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-volatility-medium rounded-full" />
              <span>Medium (10-35%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-volatility-high rounded-full" />
              <span>High (&gt;35%)</span>
            </div>
          </div>
          <div className="space-y-1">
            <p className="font-medium text-muted-foreground">Liquidity</p>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-liquidity-high rounded-full" />
              <span>High</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-liquidity-medium rounded-full" />
              <span>Medium</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-liquidity-low rounded-full" />
              <span>Low</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};