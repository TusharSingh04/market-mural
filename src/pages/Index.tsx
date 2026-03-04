import { useState, useEffect, useCallback } from 'react';
import { FinancialCalendar } from '@/components/FinancialCalendar/FinancialCalendar';
import { CalendarControls } from '@/components/FinancialCalendar/CalendarControls';
import { PriceAlerts } from '@/components/FinancialCalendar/PriceAlerts';
import { ReportData } from '@/components/FinancialCalendar/ReportGenerator';
import { Badge } from '@/components/ui/badge';
import { ThemeToggle } from '@/components/theme-toggle';
import { Activity, BarChart3, Calendar } from 'lucide-react';
import { binanceApi } from '@/services/binanceApi';

interface FilterState {
  showVolatility: boolean;
  showLiquidity: boolean;
  showPerformance: boolean;
  volatilityThreshold: number;
  colorScheme: string;
}

const Index = () => {
  const [selectedSymbol, setSelectedSymbol] = useState('BTCUSDT');
  const [filters, setFilters] = useState<FilterState>({
    showVolatility: true,
    showLiquidity: true,
    showPerformance: true,
    volatilityThreshold: 20,
    colorScheme: 'default'
  });
  const [showReport, setShowReport] = useState(false);
  const [showChart, setShowChart] = useState(false);
  const [showIndicators, setShowIndicators] = useState(false);
  const [currentPrice, setCurrentPrice] = useState(0);
  const [reportData, setReportData] = useState<ReportData | undefined>(undefined);

  // Callback to receive reportData from FinancialCalendar
  const handleReportDataChange = useCallback((data: ReportData) => {
    setReportData(data);
  }, []);

  // Fetch current price for the selected symbol
  useEffect(() => {
    const fetchPrice = async () => {
      try {
        const data = await binanceApi.getTicker24hr(selectedSymbol);
        if (data.length > 0) {
          setCurrentPrice(data[0].price);
        }
      } catch (error) {
        console.error('Error fetching price:', error);
      }
    };

    fetchPrice();
    const interval = setInterval(fetchPrice, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, [selectedSymbol]);

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-background">
      {/* Fixed Header */}
      <header className="flex-shrink-0 border-b border-border bg-card/50 backdrop-blur-sm z-40">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <BarChart3 className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">
                  Market Mural
                </h1>
                <p className="text-sm text-muted-foreground">
                  Interactive volatility, liquidity & performance visualization
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="flex items-center gap-2">
                <Activity className="w-3 h-3" />
                Real-time Data
              </Badge>
              <Badge variant="outline" className="flex items-center gap-2">
                <Calendar className="w-3 h-3" />
                Multi-timeframe
              </Badge>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content - Fixed height with scrollable panels */}
      <main className="flex-1 overflow-hidden">
        <div className="h-full container mx-auto px-6 py-4">
          <div className="h-full grid grid-cols-12 gap-6">
            {/* Left Sidebar - Scrollable */}
            <aside className="col-span-12 lg:col-span-3 h-full overflow-y-auto scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent pr-2">
              <div className="space-y-6 pb-6">
                <CalendarControls
                  symbol={selectedSymbol}
                  onSymbolChange={setSelectedSymbol}
                  filters={filters}
                  onFiltersChange={setFilters}
                  reportData={reportData}
                  onShowReport={() => setShowReport(true)}
                  onShowChart={() => setShowChart(true)}
                  onShowIndicators={() => setShowIndicators(true)}
                />
                
                {/* Price Alerts */}
                <PriceAlerts
                  symbol={selectedSymbol}
                  currentPrice={currentPrice}
                />
              </div>
            </aside>

            {/* Main Calendar Area - Scrollable */}
            <section className="col-span-12 lg:col-span-9 h-full overflow-y-auto scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent pr-2">
              <div className="pb-6">
                <FinancialCalendar 
                  symbol={selectedSymbol} 
                  filters={filters}
                  showIndicators={showIndicators}
                  onCloseIndicators={() => setShowIndicators(false)}
                  onReportDataChange={handleReportDataChange}
                />
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;