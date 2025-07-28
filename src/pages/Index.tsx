import { useState } from 'react';
import { FinancialCalendar } from '@/components/FinancialCalendar/FinancialCalendar';
import { CalendarControls } from '@/components/FinancialCalendar/CalendarControls';
import { ReportData } from '@/components/FinancialCalendar/ReportGenerator';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Activity, BarChart3, Calendar } from 'lucide-react';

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

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <BarChart3 className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">
                  Financial Calendar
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
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-12 gap-6">
          {/* Controls Sidebar */}
          <div className="col-span-12 lg:col-span-3">
            <CalendarControls
              symbol={selectedSymbol}
              onSymbolChange={setSelectedSymbol}
              filters={filters}
              onFiltersChange={setFilters}
              onShowReport={() => setShowReport(true)}
              onShowChart={() => setShowChart(true)}
              className="sticky top-24"
            />
          </div>

          {/* Calendar Main Area */}
          <div className="col-span-12 lg:col-span-9">
            <FinancialCalendar symbol={selectedSymbol} filters={filters} />
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <Card className="p-6 bg-card border-border shadow-card">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-gain/10 rounded-lg">
                <TrendingUp className="w-5 h-5 text-gain" />
              </div>
              <h3 className="font-semibold">Volatility Analysis</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Real-time volatility tracking with color-coded heatmaps. 
              Visualize market stability and identify high-risk periods.
            </p>
          </Card>

          <Card className="p-6 bg-card border-border shadow-card">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Activity className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-semibold">Liquidity Insights</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Monitor trading volume and market liquidity patterns. 
              Understand market depth and trading opportunities.
            </p>
          </Card>

          <Card className="p-6 bg-card border-border shadow-card">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-warning/10 rounded-lg">
                <BarChart3 className="w-5 h-5 text-warning" />
              </div>
              <h3 className="font-semibold">Performance Tracking</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Track daily, weekly, and monthly performance metrics. 
              Compare returns and identify trending patterns.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Index;