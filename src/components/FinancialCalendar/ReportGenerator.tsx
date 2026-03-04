import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { CalendarCellData } from './CalendarCell';
import { ViewMode } from './FinancialCalendar';

export interface ReportData {
  viewMode: ViewMode;
  currentDate: Date;
  symbol: string;
  calendarData: CalendarCellData[];
  selectedCell?: CalendarCellData | null;
}

export class ReportGenerator {
  static generateReport(data: ReportData): string {
    const { viewMode, currentDate, symbol, calendarData, selectedCell } = data;
    
    let report = '';
    
    switch (viewMode) {
      case 'day':
        report = this.generateDailyReport(currentDate, symbol, calendarData, selectedCell);
        break;
      case 'week':
        report = this.generateWeeklyReport(currentDate, symbol, calendarData);
        break;
      case 'month':
        report = this.generateMonthlyReport(currentDate, symbol, calendarData);
        break;
    }
    
    return report;
  }

  private static generateDailyReport(date: Date, symbol: string, data: CalendarCellData[], selectedCell?: CalendarCellData | null): string {
    const dayData = selectedCell || data.find(d => d.date.toDateString() === date.toDateString());
    
    if (!dayData || dayData.isFutureWithoutData) {
      return `Daily Report - ${format(date, 'MMMM dd, yyyy')}\n\n${symbol}\n\nNo data available for this date.`;
    }

    return `DAILY FINANCIAL REPORT
=====================================

Date: ${format(date, 'EEEE, MMMM dd, yyyy')}
Symbol: ${symbol}
Generated: ${format(new Date(), 'PPpp')}

PRICE METRICS
-------------
Open Price: $${dayData.open?.toLocaleString() || 'N/A'}
Close Price: $${dayData.close?.toLocaleString() || 'N/A'}
High Price: $${dayData.high?.toLocaleString() || 'N/A'}
Low Price: $${dayData.low?.toLocaleString() || 'N/A'}
Price Change: ${dayData.performance?.toFixed(2) || 'N/A'}%

VOLATILITY ANALYSIS
------------------
Intraday Volatility: ${dayData.volatility?.toFixed(2) || 'N/A'}%
Volatility Range: ${dayData.high && dayData.low ? `$${(dayData.high - dayData.low).toLocaleString()}` : 'N/A'}
Volatility Classification: ${this.getVolatilityClassification(dayData.volatility)}

TRADING VOLUME & LIQUIDITY
--------------------------
Trading Volume: ${dayData.volume?.toLocaleString() || 'N/A'}
Liquidity Score: ${dayData.liquidity?.toLocaleString() || 'N/A'}
Liquidity Level: ${this.getLiquidityLevel(dayData.liquidity)}

PERFORMANCE SUMMARY
------------------
Price Change Percentage: ${dayData.performance?.toFixed(2) || 'N/A'}%
Performance Classification: ${this.getPerformanceClassification(dayData.performance)}
Trend Direction: ${dayData.performance && dayData.performance > 0 ? 'Bullish' : dayData.performance && dayData.performance < 0 ? 'Bearish' : 'Neutral'}

RISK ASSESSMENT
---------------
Risk Level: ${this.getRiskLevel(dayData.volatility, dayData.performance)}
Trading Recommendation: ${this.getTradingRecommendation(dayData)}
`;
  }

  private static generateWeeklyReport(date: Date, symbol: string, data: CalendarCellData[]): string {
    const weekStart = startOfWeek(date);
    const weekEnd = endOfWeek(date);
    const weekData = data.filter(d => d.date >= weekStart && d.date <= weekEnd && !d.isFutureWithoutData);
    
    if (weekData.length === 0) {
      return `Weekly Report - Week of ${format(weekStart, 'MMM dd')} - ${format(weekEnd, 'MMM dd, yyyy')}\n\n${symbol}\n\nNo data available for this week.`;
    }

    const avgVolatility = weekData.reduce((sum, d) => sum + (d.volatility || 0), 0) / weekData.length;
    const totalVolume = weekData.reduce((sum, d) => sum + (d.volume || 0), 0);
    const weekPerformance = weekData.length > 0 ? 
      ((weekData[weekData.length - 1].close || 0) - (weekData[0].open || 0)) / (weekData[0].open || 1) * 100 : 0;

    return `WEEKLY FINANCIAL REPORT
======================================

Week: ${format(weekStart, 'MMM dd')} - ${format(weekEnd, 'MMM dd, yyyy')}
Symbol: ${symbol}
Trading Days: ${weekData.length}
Generated: ${format(new Date(), 'PPpp')}

WEEKLY PERFORMANCE SUMMARY
--------------------------
Weekly Return: ${weekPerformance.toFixed(2)}%
Best Day: ${this.getBestDay(weekData)}
Worst Day: ${this.getWorstDay(weekData)}
Performance Classification: ${this.getPerformanceClassification(weekPerformance)}

VOLATILITY ANALYSIS
------------------
Average Daily Volatility: ${avgVolatility.toFixed(2)}%
Highest Volatility Day: ${this.getHighestVolatilityDay(weekData)}
Lowest Volatility Day: ${this.getLowestVolatilityDay(weekData)}
Volatility Trend: ${this.getVolatilityTrend(weekData)}

VOLUME & LIQUIDITY
------------------
Total Weekly Volume: ${totalVolume.toLocaleString()}
Average Daily Volume: ${(totalVolume / weekData.length).toLocaleString()}
Highest Volume Day: ${this.getHighestVolumeDay(weekData)}
Liquidity Assessment: ${this.getWeeklyLiquidityAssessment(weekData)}

DAILY BREAKDOWN
---------------
${weekData.map(d => 
  `${format(d.date, 'EEE, MMM dd')}: ${d.performance?.toFixed(2) || 'N/A'}% | Vol: ${d.volatility?.toFixed(1) || 'N/A'}% | Volume: ${d.volume?.toLocaleString() || 'N/A'}`
).join('\n')}

WEEKLY INSIGHTS
---------------
Market Trend: ${weekPerformance > 2 ? 'Strong Bullish' : weekPerformance > 0 ? 'Bullish' : weekPerformance < -2 ? 'Strong Bearish' : weekPerformance < 0 ? 'Bearish' : 'Sideways'}
Risk Level: ${this.getWeeklyRiskLevel(avgVolatility, weekPerformance)}
Trading Recommendation: ${this.getWeeklyTradingRecommendation(weekData, weekPerformance)}
`;
  }

  private static generateMonthlyReport(date: Date, symbol: string, data: CalendarCellData[]): string {
    const monthStart = startOfMonth(date);
    const monthEnd = endOfMonth(date);
    const monthData = data.filter(d => d.date >= monthStart && d.date <= monthEnd && !d.isFutureWithoutData);
    
    if (monthData.length === 0) {
      return `Monthly Report - ${format(date, 'MMMM yyyy')}\n\n${symbol}\n\nNo data available for this month.`;
    }

    const avgVolatility = monthData.reduce((sum, d) => sum + (d.volatility || 0), 0) / monthData.length;
    const totalVolume = monthData.reduce((sum, d) => sum + (d.volume || 0), 0);
    const monthPerformance = monthData.length > 0 ? 
      ((monthData[monthData.length - 1].close || 0) - (monthData[0].open || 0)) / (monthData[0].open || 1) * 100 : 0;

    const weeklyData = this.groupDataByWeeks(monthData);

    return `MONTHLY FINANCIAL REPORT
=======================================

Month: ${format(date, 'MMMM yyyy')}
Symbol: ${symbol}
Trading Days: ${monthData.length}
Generated: ${format(new Date(), 'PPpp')}

MONTHLY PERFORMANCE HIGHLIGHTS
------------------------------
Monthly Return: ${monthPerformance.toFixed(2)}%
Best Trading Day: ${this.getBestDay(monthData)}
Worst Trading Day: ${this.getWorstDay(monthData)}
Win Rate: ${this.getWinRate(monthData)}%
Average Daily Return: ${this.getAverageReturn(monthData)}%

VOLATILITY TRENDS
-----------------
Average Monthly Volatility: ${avgVolatility.toFixed(2)}%
Volatility Range: ${this.getVolatilityRange(monthData)}
Most Volatile Period: ${this.getMostVolatilePeriod(monthData)}
Volatility Trend: ${this.getMonthlyVolatilityTrend(monthData)}

LIQUIDITY PATTERNS
------------------
Total Monthly Volume: ${totalVolume.toLocaleString()}
Average Daily Volume: ${(totalVolume / monthData.length).toLocaleString()}
Peak Liquidity Day: ${this.getHighestVolumeDay(monthData)}
Liquidity Consistency: ${this.getLiquidityConsistency(monthData)}

WEEKLY BREAKDOWN
----------------
${weeklyData.map((week, index) => {
  const weekReturn = week.length > 0 ? 
    ((week[week.length - 1].close || 0) - (week[0].open || 0)) / (week[0].open || 1) * 100 : 0;
  const weekAvgVol = week.reduce((sum, d) => sum + (d.volatility || 0), 0) / week.length;
  return `Week ${index + 1}: ${weekReturn.toFixed(2)}% | Avg Vol: ${weekAvgVol.toFixed(1)}% | Days: ${week.length}`;
}).join('\n')}

MONTHLY INSIGHTS & ANALYSIS
---------------------------
Market Sentiment: ${this.getMarketSentiment(monthPerformance, avgVolatility)}
Risk Assessment: ${this.getMonthlyRiskAssessment(monthData)}
Support/Resistance Levels: ${this.getSupportResistanceLevels(monthData)}
Trading Strategy Recommendation: ${this.getMonthlyTradingStrategy(monthData)}

KEY STATISTICS
--------------
Sharpe Ratio: ${this.calculateSharpeRatio(monthData)}
Maximum Drawdown: ${this.getMaxDrawdown(monthData)}%
Volatility-Adjusted Return: ${this.getVolatilityAdjustedReturn(monthPerformance, avgVolatility)}
`;
  }

  // Helper methods for calculations
  private static getVolatilityClassification(volatility?: number): string {
    if (!volatility) return 'Unknown';
    if (volatility < 10) return 'Low';
    if (volatility < 20) return 'Moderate';
    if (volatility < 35) return 'High';
    return 'Extreme';
  }

  private static getLiquidityLevel(liquidity?: number): string {
    if (!liquidity) return 'Unknown';
    if (liquidity > 1000000) return 'High';
    if (liquidity > 100000) return 'Medium';
    return 'Low';
  }

  private static getPerformanceClassification(performance?: number): string {
    if (!performance) return 'Neutral';
    if (performance > 5) return 'Strong Positive';
    if (performance > 0) return 'Positive';
    if (performance < -5) return 'Strong Negative';
    return 'Negative';
  }

  private static getRiskLevel(volatility?: number, performance?: number): string {
    if (!volatility) return 'Unknown';
    const vol = volatility;
    const perf = Math.abs(performance || 0);
    
    if (vol > 50 || perf > 10) return 'Very High';
    if (vol > 35 || perf > 5) return 'High';
    if (vol > 20 || perf > 2) return 'Medium';
    return 'Low';
  }

  private static getTradingRecommendation(data: CalendarCellData): string {
    if (!data.volatility || !data.performance) return 'Insufficient data for recommendation';
    
    if (data.volatility > 50) return 'High risk - Consider reduced position size';
    if (data.performance > 5) return 'Strong momentum - Consider taking profits';
    if (data.performance < -5) return 'Oversold conditions - Potential buying opportunity';
    if (data.volatility < 10) return 'Low volatility - Good for accumulation';
    return 'Normal trading conditions';
  }

  private static getBestDay(data: CalendarCellData[]): string {
    const best = data.reduce((prev, curr) => 
      (curr.performance || -Infinity) > (prev.performance || -Infinity) ? curr : prev
    );
    return `${format(best.date, 'MMM dd')}: +${best.performance?.toFixed(2) || 'N/A'}%`;
  }

  private static getWorstDay(data: CalendarCellData[]): string {
    const worst = data.reduce((prev, curr) => 
      (curr.performance || Infinity) < (prev.performance || Infinity) ? curr : prev
    );
    return `${format(worst.date, 'MMM dd')}: ${worst.performance?.toFixed(2) || 'N/A'}%`;
  }

  private static getHighestVolatilityDay(data: CalendarCellData[]): string {
    const highest = data.reduce((prev, curr) => 
      (curr.volatility || 0) > (prev.volatility || 0) ? curr : prev
    );
    return `${format(highest.date, 'MMM dd')}: ${highest.volatility?.toFixed(2) || 'N/A'}%`;
  }

  private static getLowestVolatilityDay(data: CalendarCellData[]): string {
    const lowest = data.reduce((prev, curr) => 
      (curr.volatility || Infinity) < (prev.volatility || Infinity) ? curr : prev
    );
    return `${format(lowest.date, 'MMM dd')}: ${lowest.volatility?.toFixed(2) || 'N/A'}%`;
  }

  private static getHighestVolumeDay(data: CalendarCellData[]): string {
    const highest = data.reduce((prev, curr) => 
      (curr.volume || 0) > (prev.volume || 0) ? curr : prev
    );
    return `${format(highest.date, 'MMM dd')}: ${highest.volume?.toLocaleString() || 'N/A'}`;
  }

  private static getVolatilityTrend(data: CalendarCellData[]): string {
    if (data.length < 2) return 'Insufficient data';
    const firstHalf = data.slice(0, Math.floor(data.length / 2));
    const secondHalf = data.slice(Math.floor(data.length / 2));
    
    const firstAvg = firstHalf.reduce((sum, d) => sum + (d.volatility || 0), 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, d) => sum + (d.volatility || 0), 0) / secondHalf.length;
    
    if (secondAvg > firstAvg * 1.1) return 'Increasing';
    if (secondAvg < firstAvg * 0.9) return 'Decreasing';
    return 'Stable';
  }

  private static getWeeklyLiquidityAssessment(data: CalendarCellData[]): string {
    const avgLiquidity = data.reduce((sum, d) => sum + (d.liquidity || 0), 0) / data.length;
    if (avgLiquidity > 1000000) return 'High - Good for large trades';
    if (avgLiquidity > 100000) return 'Medium - Suitable for most trades';
    return 'Low - Exercise caution with large orders';
  }

  private static getWeeklyRiskLevel(avgVolatility: number, weekPerformance: number): string {
    const risk = (avgVolatility * 0.7) + (Math.abs(weekPerformance) * 0.3);
    if (risk > 30) return 'Very High';
    if (risk > 20) return 'High';
    if (risk > 10) return 'Medium';
    return 'Low';
  }

  private static getWeeklyTradingRecommendation(data: CalendarCellData[], weekPerformance: number): string {
    const avgVolatility = data.reduce((sum, d) => sum + (d.volatility || 0), 0) / data.length;
    
    if (avgVolatility > 40) return 'High volatility week - Use tight stop-losses';
    if (weekPerformance > 10) return 'Strong weekly gains - Consider profit-taking';
    if (weekPerformance < -10) return 'Significant decline - Look for reversal signals';
    if (avgVolatility < 15) return 'Stable week - Good for swing trading';
    return 'Normal market conditions - Follow your trading plan';
  }

  private static groupDataByWeeks(data: CalendarCellData[]): CalendarCellData[][] {
    const weeks: CalendarCellData[][] = [];
    let currentWeek: CalendarCellData[] = [];
    let currentWeekStart: Date | null = null;
    
    data.forEach(d => {
      const weekStart = startOfWeek(d.date);
      if (!currentWeekStart || weekStart.getTime() !== currentWeekStart.getTime()) {
        if (currentWeek.length > 0) {
          weeks.push(currentWeek);
        }
        currentWeek = [d];
        currentWeekStart = weekStart;
      } else {
        currentWeek.push(d);
      }
    });
    
    if (currentWeek.length > 0) {
      weeks.push(currentWeek);
    }
    
    return weeks;
  }

  private static getWinRate(data: CalendarCellData[]): number {
    const validData = data.filter(d => d.performance !== undefined);
    const wins = validData.filter(d => (d.performance || 0) > 0).length;
    return validData.length > 0 ? (wins / validData.length) * 100 : 0;
  }

  private static getAverageReturn(data: CalendarCellData[]): number {
    const validData = data.filter(d => d.performance !== undefined);
    const sum = validData.reduce((sum, d) => sum + (d.performance || 0), 0);
    return validData.length > 0 ? sum / validData.length : 0;
  }

  private static getVolatilityRange(data: CalendarCellData[]): string {
    const validData = data.filter(d => d.volatility !== undefined);
    if (validData.length === 0) return 'No data';
    
    const min = Math.min(...validData.map(d => d.volatility || 0));
    const max = Math.max(...validData.map(d => d.volatility || 0));
    return `${min.toFixed(2)}% - ${max.toFixed(2)}%`;
  }

  private static getMostVolatilePeriod(data: CalendarCellData[]): string {
    const highest = data.reduce((prev, curr) => 
      (curr.volatility || 0) > (prev.volatility || 0) ? curr : prev
    );
    return format(highest.date, 'MMM dd');
  }

  private static getMonthlyVolatilityTrend(data: CalendarCellData[]): string {
    if (data.length < 7) return 'Insufficient data';
    
    const weeks = this.groupDataByWeeks(data);
    const weeklyAvgs = weeks.map(week => 
      week.reduce((sum, d) => sum + (d.volatility || 0), 0) / week.length
    );
    
    let increasing = 0;
    let decreasing = 0;
    
    for (let i = 1; i < weeklyAvgs.length; i++) {
      if (weeklyAvgs[i] > weeklyAvgs[i - 1]) increasing++;
      else if (weeklyAvgs[i] < weeklyAvgs[i - 1]) decreasing++;
    }
    
    if (increasing > decreasing) return 'Increasing trend';
    if (decreasing > increasing) return 'Decreasing trend';
    return 'Mixed/Stable';
  }

  private static getLiquidityConsistency(data: CalendarCellData[]): string {
    const validData = data.filter(d => d.liquidity !== undefined);
    if (validData.length < 2) return 'Insufficient data';
    
    const avg = validData.reduce((sum, d) => sum + (d.liquidity || 0), 0) / validData.length;
    const variance = validData.reduce((sum, d) => sum + Math.pow((d.liquidity || 0) - avg, 2), 0) / validData.length;
    const stdDev = Math.sqrt(variance);
    const cv = stdDev / avg; // Coefficient of variation
    
    if (cv < 0.3) return 'High consistency';
    if (cv < 0.6) return 'Moderate consistency';
    return 'Low consistency';
  }

  private static getMarketSentiment(monthPerformance: number, avgVolatility: number): string {
    if (monthPerformance > 5 && avgVolatility < 25) return 'Bullish with confidence';
    if (monthPerformance > 0 && avgVolatility < 35) return 'Cautiously optimistic';
    if (monthPerformance < -5 && avgVolatility > 35) return 'Bearish with high uncertainty';
    if (monthPerformance < 0) return 'Bearish sentiment';
    if (avgVolatility > 40) return 'High uncertainty';
    return 'Neutral market sentiment';
  }

  private static getMonthlyRiskAssessment(data: CalendarCellData[]): string {
    const avgVol = data.reduce((sum, d) => sum + (d.volatility || 0), 0) / data.length;
    const maxDD = this.getMaxDrawdownValue(data);
    
    if (avgVol > 40 || maxDD > 20) return 'High risk environment';
    if (avgVol > 25 || maxDD > 10) return 'Elevated risk levels';
    if (avgVol > 15 || maxDD > 5) return 'Moderate risk environment';
    return 'Low risk environment';
  }

  private static getSupportResistanceLevels(data: CalendarCellData[]): string {
    const validData = data.filter(d => d.high !== undefined && d.low !== undefined);
    if (validData.length === 0) return 'Insufficient data';
    
    const highs = validData.map(d => d.high || 0);
    const lows = validData.map(d => d.low || 0);
    
    const resistance = Math.max(...highs);
    const support = Math.min(...lows);
    
    return `Support: $${support.toLocaleString()}, Resistance: $${resistance.toLocaleString()}`;
  }

  private static getMonthlyTradingStrategy(data: CalendarCellData[]): string {
    const avgVol = data.reduce((sum, d) => sum + (d.volatility || 0), 0) / data.length;
    const trend = this.getAverageReturn(data);
    const winRate = this.getWinRate(data);
    
    if (avgVol > 35) return 'High volatility - Use shorter timeframes and tight risk management';
    if (trend > 3 && winRate > 60) return 'Strong trend - Consider trend-following strategies';
    if (trend < -3 && winRate < 40) return 'Bearish trend - Consider contrarian or defensive strategies';
    if (avgVol < 15) return 'Low volatility - Range trading or carry strategies may be effective';
    return 'Mixed conditions - Diversified approach recommended';
  }

  private static calculateSharpeRatio(data: CalendarCellData[]): string {
    const returns = data.filter(d => d.performance !== undefined).map(d => d.performance || 0);
    if (returns.length < 2) return 'N/A';
    
    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length;
    const stdDev = Math.sqrt(variance);
    
    if (stdDev === 0) return 'N/A';
    return (avgReturn / stdDev).toFixed(3);
  }

  private static getMaxDrawdown(data: CalendarCellData[]): number {
    return this.getMaxDrawdownValue(data);
  }

  private static getMaxDrawdownValue(data: CalendarCellData[]): number {
    const validData = data.filter(d => d.close !== undefined);
    if (validData.length < 2) return 0;
    
    let maxDrawdown = 0;
    let peak = validData[0].close || 0;
    
    for (const d of validData) {
      const price = d.close || 0;
      if (price > peak) {
        peak = price;
      } else {
        const drawdown = ((peak - price) / peak) * 100;
        maxDrawdown = Math.max(maxDrawdown, drawdown);
      }
    }
    
    return maxDrawdown;
  }

  private static getVolatilityAdjustedReturn(performance: number, volatility: number): string {
    if (volatility === 0) return 'N/A';
    return (performance / volatility).toFixed(3);
  }

  static async exportToPDF(data: ReportData, elementId?: string): Promise<void> {
    try {
      const report = this.generateReport(data);
      const pdf = new jsPDF();
      
      // Add title
      pdf.setFontSize(16);
      pdf.text(`${data.viewMode.toUpperCase()} FINANCIAL REPORT`, 20, 20);
      
      // Add content
      pdf.setFontSize(10);
      const lines = report.split('\n');
      let y = 35;
      
      for (const line of lines) {
        if (y > 280) {
          pdf.addPage();
          y = 20;
        }
        pdf.text(line, 20, y);
        y += 5;
      }
      
      // If element ID is provided, capture screenshot and add to PDF
      if (elementId) {
        const element = document.getElementById(elementId);
        if (element) {
          try {
            const canvas = await html2canvas(element, {
              scale: 1,
              useCORS: true,
              allowTaint: true
            });
            
            pdf.addPage();
            const imgData = canvas.toDataURL('image/png');
            const imgWidth = 170;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            pdf.addImage(imgData, 'PNG', 20, 20, imgWidth, Math.min(imgHeight, 250));
          } catch (error) {
            console.warn('Could not capture calendar screenshot:', error);
          }
        }
      }
      
      // Save the PDF
      const fileName = `${data.symbol}_${data.viewMode}_report_${format(data.currentDate, 'yyyy-MM-dd')}.pdf`;
      pdf.save(fileName);
    } catch (error) {
      console.error('Error generating PDF:', error);
      throw new Error('Failed to generate PDF report');
    }
  }

  // CSV Export functionality
  static exportToCSV(data: ReportData): void {
    const { calendarData, symbol, viewMode, currentDate } = data;
    const validData = calendarData.filter(d => !d.isFutureWithoutData);

    // CSV headers
    const headers = [
      'Date',
      'Open',
      'High',
      'Low',
      'Close',
      'Volume',
      'Performance (%)',
      'Volatility (%)',
      'Liquidity'
    ];

    // Convert data to CSV rows
    const rows = validData.map(d => [
      format(d.date, 'yyyy-MM-dd'),
      d.open?.toFixed(2) ?? '',
      d.high?.toFixed(2) ?? '',
      d.low?.toFixed(2) ?? '',
      d.close?.toFixed(2) ?? '',
      d.volume?.toFixed(0) ?? '',
      d.performance?.toFixed(4) ?? '',
      d.volatility?.toFixed(4) ?? '',
      d.liquidity?.toFixed(2) ?? ''
    ]);

    // Combine headers and rows
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    // Create and trigger download  
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `${symbol}_${viewMode}_data_${format(currentDate, 'yyyy-MM-dd')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Export summary statistics as CSV
  static exportSummaryCSV(data: ReportData): void {
    const { calendarData, symbol, viewMode, currentDate } = data;
    const validData = calendarData.filter(d => !d.isFutureWithoutData);

    if (validData.length === 0) {
      console.warn('No data available for export');
      return;
    }

    // Calculate summary statistics
    const avgVolatility = validData.reduce((sum, d) => sum + (d.volatility || 0), 0) / validData.length;
    const avgPerformance = validData.reduce((sum, d) => sum + (d.performance || 0), 0) / validData.length;
    const totalVolume = validData.reduce((sum, d) => sum + (d.volume || 0), 0);
    const winRate = this.getWinRate(validData);
    const maxDrawdown = this.getMaxDrawdownValue(validData);
    
    const prices = validData.filter(d => d.close !== undefined).map(d => d.close!);
    const highs = validData.filter(d => d.high !== undefined).map(d => d.high!);
    const lows = validData.filter(d => d.low !== undefined).map(d => d.low!);

    const summaryData = [
      ['Metric', 'Value'],
      ['Symbol', symbol],
      ['View Mode', viewMode],
      ['Report Date', format(currentDate, 'yyyy-MM-dd')],
      ['Data Points', validData.length.toString()],
      [''],  // Empty row for spacing
      ['PRICE METRICS', ''],
      ['Start Price', prices.length > 0 ? prices[0].toFixed(2) : 'N/A'],
      ['End Price', prices.length > 0 ? prices[prices.length - 1].toFixed(2) : 'N/A'],
      ['Highest Price', highs.length > 0 ? Math.max(...highs).toFixed(2) : 'N/A'],
      ['Lowest Price', lows.length > 0 ? Math.min(...lows).toFixed(2) : 'N/A'],
      [''],
      ['PERFORMANCE METRICS', ''],
      ['Average Daily Return (%)', avgPerformance.toFixed(4)],
      ['Win Rate (%)', winRate.toFixed(2)],
      ['Maximum Drawdown (%)', maxDrawdown.toFixed(2)],
      ['Sharpe Ratio', this.calculateSharpeRatio(validData)],
      [''],
      ['VOLATILITY METRICS', ''],
      ['Average Volatility (%)', avgVolatility.toFixed(4)],
      ['Volatility Range', this.getVolatilityRange(validData)],
      ['Volatility Trend', this.getVolatilityTrend(validData)],
      [''],
      ['VOLUME METRICS', ''],
      ['Total Volume', totalVolume.toLocaleString()],
      ['Average Daily Volume', (totalVolume / validData.length).toLocaleString()],
      ['Liquidity Assessment', this.getWeeklyLiquidityAssessment(validData)]
    ];

    const csvContent = summaryData.map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `${symbol}_${viewMode}_summary_${format(currentDate, 'yyyy-MM-dd')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Export chart data as PNG
  static async exportChartAsPNG(elementId: string, fileName: string): Promise<void> {
    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error('Element not found');
    }

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: null
      });

      const link = document.createElement('a');
      link.download = `${fileName}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('Error exporting chart:', error);
      throw new Error('Failed to export chart as PNG');
    }
  }
}