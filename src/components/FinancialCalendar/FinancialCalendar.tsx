import { useState, useEffect, useMemo, useCallback } from 'react';
import { addDays, addWeeks, addMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, isSameMonth, isToday, format, subMonths, addYears } from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar, BarChart3, TrendingUp, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CalendarCell, CalendarCellData } from './CalendarCell';
import { CalendarSkeleton } from './CalendarSkeleton';
import { DataPanel } from './DataPanel';
import { PriceChart } from './PriceChart';
import { TechnicalIndicatorsPanel } from './TechnicalIndicatorsPanel';
import { ReportGenerator, ReportData } from './ReportGenerator';
import { cn } from '@/lib/utils';
import { binanceApi, CryptoData, KlineData } from '@/services/binanceApi';
import { PriceData } from '@/services/technicalIndicators';

export type ViewMode = 'day' | 'week' | 'month';

interface FilterState {
  showVolatility: boolean;
  showLiquidity: boolean;
  showPerformance: boolean;
  volatilityThreshold: number;
  colorScheme: string;
}

interface FinancialCalendarProps {
  symbol?: string;
  filters?: FilterState;
  className?: string;
  showIndicators?: boolean;
  onCloseIndicators?: () => void;
  onReportDataChange?: (data: ReportData) => void;
}

export const FinancialCalendar = ({ symbol = 'BTCUSDT', filters, className, showIndicators, onCloseIndicators, onReportDataChange }: FinancialCalendarProps) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [cryptoData, setCryptoData] = useState<CryptoData[]>([]);
  const [klineData, setKlineData] = useState<KlineData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCell, setSelectedCell] = useState<CalendarCellData | null>(null);
  const [showReport, setShowReport] = useState(false);
  const [showChart, setShowChart] = useState(false);
  const [reportText, setReportText] = useState<string>('');

  // Convert kline data to price data for technical indicators
  const priceData: PriceData[] = useMemo(() => {
    return klineData.map(k => ({
      date: new Date(k.openTime),
      open: k.open,
      high: k.high,
      low: k.low,
      close: k.close,
      volume: k.volume
    })).sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [klineData]);

  const currentPrice = useMemo(() => {
    if (cryptoData.length > 0) return cryptoData[0].price;
    if (priceData.length > 0) return priceData[priceData.length - 1].close;
    return 0;
  }, [cryptoData, priceData]);

  // Fetch data on component mount and when symbol changes
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [tickerData, klines] = await Promise.all([
          binanceApi.getTicker24hr(symbol),
          binanceApi.getKlineData(symbol, '1d', undefined, undefined, 500)
        ]);
        
        setCryptoData(tickerData);
        setKlineData(klines);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [symbol]);

  // Generate calendar data based on view mode
  const calendarData = useMemo(() => {
    // ... keep existing code (calendar data generation)
    const data: CalendarCellData[] = [];
    const now = new Date();
    
    if (viewMode === 'month') {
      const monthStart = startOfMonth(currentDate);
      const monthEnd = endOfMonth(currentDate);
      const calendarStart = startOfWeek(monthStart);
      const calendarEnd = endOfWeek(monthEnd);
      
      let day = calendarStart;
      while (day <= calendarEnd) {
        const klineForDay = klineData.find(k => {
          const klineDate = new Date(k.openTime);
          return klineDate.toDateString() === day.toDateString();
        });
        
        const hasRealData = !!klineForDay;
        const isFutureWithoutData = day > now && !hasRealData;
        
        data.push({
          date: new Date(day),
          volatility: hasRealData ? Math.abs((klineForDay.high - klineForDay.low) / klineForDay.open * 100) : undefined,
          liquidity: hasRealData ? klineForDay.volume * (klineForDay.high + klineForDay.low) / 2 : undefined,
          performance: hasRealData ? ((klineForDay.close - klineForDay.open) / klineForDay.open * 100) : undefined,
          volume: klineForDay?.volume,
          high: klineForDay?.high,
          low: klineForDay?.low,
          open: klineForDay?.open,
          close: klineForDay?.close,
          isToday: isToday(day),
          isSelected: selectedDate ? day.toDateString() === selectedDate.toDateString() : false,
          isCurrentMonth: isSameMonth(day, currentDate),
          isFutureWithoutData
        });
        
        day = addDays(day, 1);
      }
    } else if (viewMode === 'week') {
      const weekStart = startOfWeek(currentDate);
      const weekEnd = endOfWeek(currentDate);
      
      let day = weekStart;
      while (day <= weekEnd) {
        const klineForDay = klineData.find(k => {
          const klineDate = new Date(k.openTime);
          return klineDate.toDateString() === day.toDateString();
        });
        
        const hasRealData = !!klineForDay;
        const isFutureWithoutData = day > now && !hasRealData;
        
        data.push({
          date: new Date(day),
          volatility: hasRealData ? Math.abs((klineForDay.high - klineForDay.low) / klineForDay.open * 100) : undefined,
          liquidity: hasRealData ? klineForDay.volume * (klineForDay.high + klineForDay.low) / 2 : undefined,
          performance: hasRealData ? ((klineForDay.close - klineForDay.open) / klineForDay.open * 100) : undefined,
          volume: klineForDay?.volume,
          high: klineForDay?.high,
          low: klineForDay?.low,
          open: klineForDay?.open,
          close: klineForDay?.close,
          isToday: isToday(day),
          isSelected: selectedDate ? day.toDateString() === selectedDate.toDateString() : false,
          isCurrentMonth: true,
          isFutureWithoutData
        });
        
        day = addDays(day, 1);
      }
    } else if (viewMode === 'day') {
      const klineForDay = klineData.find(k => {
        const klineDate = new Date(k.openTime);
        return klineDate.toDateString() === currentDate.toDateString();
      });
      
      const hasRealData = !!klineForDay;
      const isFutureWithoutData = currentDate > now && !hasRealData;
      
      data.push({
        date: new Date(currentDate),
        volatility: hasRealData ? Math.abs((klineForDay.high - klineForDay.low) / klineForDay.open * 100) : undefined,
        liquidity: hasRealData ? klineForDay.volume * (klineForDay.high + klineForDay.low) / 2 : undefined,
        performance: hasRealData ? ((klineForDay.close - klineForDay.open) / klineForDay.open * 100) : undefined,
        volume: klineForDay?.volume,
        high: klineForDay?.high,
        low: klineForDay?.low,
        open: klineForDay?.open,
        close: klineForDay?.close,
        isToday: isToday(currentDate),
        isSelected: selectedDate ? currentDate.toDateString() === selectedDate.toDateString() : false,
        isCurrentMonth: true,
        isFutureWithoutData
      });
    }
    
    return data;
  }, [currentDate, viewMode, klineData, selectedDate]);

  // Generate report data
  const reportData: ReportData = useMemo(() => ({
    viewMode,
    currentDate,
    symbol,
    calendarData: calendarData.filter(d => !d.isFutureWithoutData),
    selectedCell
  }), [viewMode, currentDate, symbol, calendarData, selectedCell]);

  // Notify parent of reportData changes
  useEffect(() => {
    if (onReportDataChange) {
      onReportDataChange(reportData);
    }
  }, [reportData, onReportDataChange]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (event.key) {
        case 'ArrowLeft':
          event.preventDefault();
          handleDateNavigation('prev');
          break;
        case 'ArrowRight':
          event.preventDefault();
          handleDateNavigation('next');
          break;
        case 'Escape':
          event.preventDefault();
          setSelectedCell(null);
          setSelectedDate(null);
          break;
        case 'Enter':
          if (selectedDate) {
            const cellData = calendarData.find(cell => 
              cell.date.toDateString() === selectedDate.toDateString()
            );
            if (cellData && !cellData.isFutureWithoutData) {
              setSelectedCell(cellData);
            }
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedDate, calendarData]);

  const handleShowReport = useCallback(() => {
    const report = ReportGenerator.generateReport(reportData);
    setReportText(report);
    setShowReport(true);
  }, [reportData]);

  const handleShowChart = useCallback(() => {
    setShowChart(true);
  }, []);

  const handleCloseReport = useCallback(() => {
    setShowReport(false);
    setReportText('');
  }, []);

  const handleCloseChart = useCallback(() => {
    setShowChart(false);
  }, []);


  const handleDateNavigation = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      switch (viewMode) {
        case 'day':
          return direction === 'next' ? addDays(prev, 1) : addDays(prev, -1);
        case 'week':
          return direction === 'next' ? addWeeks(prev, 1) : addWeeks(prev, -1);
        case 'month':
          return direction === 'next' ? addMonths(prev, 1) : addMonths(prev, -1);
        default:
          return prev;
      }
    });
  };

  const handleCellClick = (cellData: CalendarCellData) => {
    setSelectedDate(cellData.date);
    setSelectedCell(cellData);
  };

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Show skeleton while loading
  if (isLoading) {
    return (
      <div className={cn("flex gap-6", className)}>
        <CalendarSkeleton viewMode={viewMode} />
      </div>
    );
  }

  return (
    <div className={cn("flex gap-6", className)}>
      {/* Main Calendar */}
      <Card id="financial-calendar" className="flex-1 p-6 bg-card border-border shadow-card">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              <h2 className="text-2xl font-bold">
                {format(currentDate, 'MMMM yyyy')}
              </h2>
            </div>
            <Badge variant="outline" className="text-xs">
              {symbol}
            </Badge>
          </div>
          
          <div className="flex items-center gap-2">
            {/* View Mode Toggles */}
            <div className="flex bg-muted rounded-lg p-1">
              {(['day', 'week', 'month'] as ViewMode[]).map((mode) => (
                <Button
                  key={mode}
                  variant={viewMode === mode ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode(mode)}
                  className={cn(
                    "capitalize text-xs",
                    viewMode === mode && "bg-primary text-primary-foreground"
                  )}
                >
                  {mode}
                </Button>
              ))}
            </div>
            
            {/* Navigation */}
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleDateNavigation('prev')}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleDateNavigation('next')}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Enhanced Legend - Only show if filters are active */}
        {(filters?.showVolatility || filters?.showLiquidity || filters?.showPerformance) && (
          <div className="grid grid-cols-4 gap-4 mb-6 p-4 bg-muted/30 rounded-lg">
            {filters?.showVolatility && (
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Volatility</h4>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-volatility-low rounded-full shadow-sm" />
                    <span className="text-xs">Low (&lt;10%)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-volatility-medium rounded-full shadow-sm" />
                    <span className="text-xs">Medium (10-35%)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-volatility-high rounded-full shadow-sm" />
                    <span className="text-xs">High (&gt;35%)</span>
                  </div>
                </div>
              </div>
            )}
            
            {filters?.showPerformance && (
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Performance</h4>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <ChevronUp className="w-3 h-3 text-gain" />
                    <span className="text-xs">Positive</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ChevronLeft className="w-3 h-3 text-loss rotate-90" />
                    <span className="text-xs">Negative</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-neutral rounded-full" />
                    <span className="text-xs">Neutral</span>
                  </div>
                </div>
              </div>
            )}
            
            {filters?.showLiquidity && (
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Liquidity</h4>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-liquidity-high rounded-full shadow-sm" />
                    <span className="text-xs">High</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-liquidity-medium rounded-full shadow-sm" />
                    <span className="text-xs">Medium</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-liquidity-low rounded-full shadow-sm" />
                    <span className="text-xs">Low</span>
                  </div>
                </div>
              </div>
            )}
            
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Special</h4>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-primary rounded-full shadow-glow" />
                  <span className="text-xs">Today</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-accent rounded-full" />
                  <span className="text-xs">Selected</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-muted rounded-full opacity-40" />
                  <span className="text-xs">No Data</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Calendar Grid */}
        {viewMode === 'month' && (
          <div className="space-y-2">
            {/* Week day headers */}
            <div className="grid grid-cols-7 gap-2 mb-2">
              {weekDays.map(day => (
                <div
                  key={day}
                  className="text-center text-sm font-medium text-muted-foreground py-2"
                >
                  {day}
                </div>
              ))}
            </div>
            
            {/* Calendar cells */}
            <div className="grid grid-cols-7 gap-2">
              {calendarData.map((cellData, index) => (
                <CalendarCell
                  key={index}
                  data={cellData}
                  onClick={handleCellClick}
                  viewMode={viewMode}
                  filters={filters}
                />
              ))}
            </div>
          </div>
        )}

        {/* Week View */}
        {viewMode === 'week' && (
          <div className="space-y-4">
            <div className="text-center mb-4">
              <h3 className="text-lg font-semibold">
                Week of {format(startOfWeek(currentDate), 'MMM d')} - {format(endOfWeek(currentDate), 'MMM d, yyyy')}
              </h3>
            </div>
            
            {/* Week day headers */}
            <div className="grid grid-cols-7 gap-4 mb-2">
              {weekDays.map(day => (
                <div
                  key={day}
                  className="text-center text-sm font-medium text-muted-foreground py-2"
                >
                  {day}
                </div>
              ))}
            </div>
            
            {/* Week cells - larger format */}
            <div className="grid grid-cols-7 gap-4">
              {calendarData.map((cellData, index) => (
                <CalendarCell
                  key={index}
                  data={cellData}
                  onClick={handleCellClick}
                  viewMode={viewMode}
                  filters={filters}
                />
              ))}
            </div>
          </div>
        )}

        {/* Day View */}
        {viewMode === 'day' && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold">
                {format(currentDate, 'EEEE, MMMM d, yyyy')}
              </h3>
              {isToday(currentDate) && (
                <Badge variant="outline" className="mt-2">Today</Badge>
              )}
            </div>
            
            {/* Single day detailed view */}
            <div className="max-w-md mx-auto">
              {calendarData.map((cellData, index) => (
                <CalendarCell
                  key={index}
                  data={cellData}
                  onClick={handleCellClick}
                  viewMode={viewMode}
                  filters={filters}
                />
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Data Panel */}
      {selectedCell && !showReport && !showChart && (
        <DataPanel
          data={selectedCell}
          symbol={symbol}
          onClose={() => {
            setSelectedCell(null);
            setSelectedDate(null);
          }}
        />
      )}

      {/* Report Panel */}
      {showReport && (
        <Card className="w-96 p-6 bg-card border-border shadow-card max-h-[80vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Financial Report</h3>
            <Button variant="ghost" size="sm" onClick={handleCloseReport}>
              ✕
            </Button>
          </div>
          <pre className="text-xs whitespace-pre-wrap text-muted-foreground leading-relaxed">
            {reportText}
          </pre>
        </Card>
      )}

      {/* Chart Analysis Panel */}
      {showChart && (
        <div className="w-[500px]">
          <PriceChart
            data={calendarData}
            viewMode={viewMode}
            symbol={symbol}
            selectedDate={selectedDate || currentDate}
            onClose={handleCloseChart}
          />
        </div>
      )}

      {/* Technical Indicators Panel */}
      {showIndicators && priceData.length > 0 && (
        <TechnicalIndicatorsPanel
          priceData={priceData}
          currentPrice={currentPrice}
          symbol={symbol}
          onClose={onCloseIndicators}
        />
      )}
    </div>
  );
};