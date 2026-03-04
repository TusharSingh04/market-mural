import { useState } from 'react';
import { Settings, Palette, Download, Filter, Calendar, BarChart3, TrendingUp, ChevronUp, FileSpreadsheet, FileText, Image, Activity, FileDown, LineChart, AlertCircle } from 'lucide-react';
import { ReportGenerator, ReportData } from './ReportGenerator';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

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
  onShowIndicators?: () => void;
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

export const CalendarControls = ({ symbol, onSymbolChange, filters, onFiltersChange, reportData, onShowReport, onShowChart, onShowIndicators, className }: CalendarControlsProps) => {
  const [showFilters, setShowFilters] = useState(false);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [generatedReport, setGeneratedReport] = useState<string>('');
  const { toast } = useToast();

  const currentSymbolInfo = CRYPTO_SYMBOLS.find(s => s.value === symbol);

  const handleExportPDF = async () => {
    if (!reportData) {
      toast({
        title: "No Data Available",
        description: "Select a date on the calendar first to export data.",
        variant: "destructive",
      });
      return;
    }
    
    try {
      await ReportGenerator.exportToPDF(reportData, 'financial-calendar');
      toast({
        title: "Export Successful",
        description: "PDF report has been downloaded.",
      });
    } catch (error) {
      console.error('Export failed:', error);
      toast({
        title: "Export Failed",
        description: "Failed to generate PDF. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleExportCSV = () => {
    if (!reportData) {
      toast({
        title: "No Data Available", 
        description: "Select a date on the calendar first to export data.",
        variant: "destructive",
      });
      return;
    }
    ReportGenerator.exportToCSV(reportData);
    toast({
      title: "Export Successful",
      description: "CSV file has been downloaded.",
    });
  };

  const handleExportSummaryCSV = () => {
    if (!reportData) {
      toast({
        title: "No Data Available",
        description: "Select a date on the calendar first to export data.",
        variant: "destructive",
      });
      return;
    }
    ReportGenerator.exportSummaryCSV(reportData);
    toast({
      title: "Export Successful", 
      description: "Summary CSV has been downloaded.",
    });
  };

  const handleExportPNG = async () => {
    try {
      await ReportGenerator.exportChartAsPNG('financial-calendar', `${symbol}_chart`);
      toast({
        title: "Export Successful",
        description: "Chart PNG has been downloaded.",
      });
    } catch (error) {
      console.error('Export failed:', error);
      toast({
        title: "Export Failed",
        description: "Failed to capture chart. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleGenerateReport = () => {
    if (!reportData) {
      toast({
        title: "No Data Available",
        description: "Select a date on the calendar to generate a detailed report.",
        variant: "destructive",
      });
      return;
    }
    const report = ReportGenerator.generateReport(reportData);
    setGeneratedReport(report);
    setReportDialogOpen(true);
  };

  const handleAnalyze = () => {
    onShowChart(); // Shows the price chart in FinancialCalendar
    toast({
      title: "Trend Analysis",
      description: "Price chart displayed. Click on calendar dates to view detailed trends.",
    });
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
      <div className="space-y-3 mt-6">
        <h4 className="font-medium text-sm text-muted-foreground">Quick Actions</h4>
        
        {/* Export Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="w-full justify-start">
              <FileDown className="w-4 h-4 mr-2" />
              <div className="flex flex-col items-start">
                <span>Export Data</span>
                <span className="text-xs text-muted-foreground font-normal">PDF, CSV, PNG formats</span>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={handleExportPDF}>
              <FileText className="w-4 h-4 mr-2" />
              Export as PDF
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleExportCSV}>
              <FileSpreadsheet className="w-4 h-4 mr-2" />
              Export as CSV
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleExportSummaryCSV}>
              <FileSpreadsheet className="w-4 h-4 mr-2" />
              Export Summary CSV
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleExportPNG}>
              <Image className="w-4 h-4 mr-2" />
              Export Chart as PNG
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        
        {/* Generate Report Button */}
        <Dialog open={reportDialogOpen} onOpenChange={setReportDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" onClick={handleGenerateReport} className="w-full justify-start">
              <BarChart3 className="w-4 h-4 mr-2" />
              <div className="flex flex-col items-start">
                <span>Generate Report</span>
                <span className="text-xs text-muted-foreground font-normal">View detailed analysis</span>
              </div>
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Financial Report - {symbol}
              </DialogTitle>
              <DialogDescription>
                Generated on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}
              </DialogDescription>
            </DialogHeader>
            <pre className="mt-4 p-4 bg-muted rounded-lg text-sm whitespace-pre-wrap font-mono overflow-x-auto">
              {generatedReport || 'Select a date on the calendar to generate a report.'}
            </pre>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" size="sm" onClick={() => {
                if (generatedReport) {
                  const blob = new Blob([generatedReport], { type: 'text/plain' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${symbol}_report_${new Date().toISOString().split('T')[0]}.txt`;
                  a.click();
                  URL.revokeObjectURL(url);
                }
              }}>
                <Download className="w-4 h-4 mr-2" />
                Download Report
              </Button>
            </div>
          </DialogContent>
        </Dialog>
        
        {/* Analyze Trends Button */}
        <Button variant="outline" size="sm" onClick={handleAnalyze} className="w-full justify-start">
          <LineChart className="w-4 h-4 mr-2" />
          <div className="flex flex-col items-start">
            <span>Analyze Trends</span>
            <span className="text-xs text-muted-foreground font-normal">Price chart & patterns</span>
          </div>
        </Button>
        
        {/* Technical Indicators Button */}
        {onShowIndicators && (
          <Button variant="outline" size="sm" onClick={onShowIndicators} className="w-full justify-start">
            <Activity className="w-4 h-4 mr-2" />
            <div className="flex flex-col items-start">
              <span>Technical Indicators</span>
              <span className="text-xs text-muted-foreground font-normal">RSI, MACD, SMA & more</span>
            </div>
          </Button>
        )}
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