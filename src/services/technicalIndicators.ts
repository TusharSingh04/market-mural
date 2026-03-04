// Technical Analysis Indicators
// This module provides calculations for common technical indicators

export interface IndicatorResult {
  date: Date;
  value: number;
}

export interface MACDResult {
  date: Date;
  macd: number;
  signal: number;
  histogram: number;
}

export interface BollingerBandsResult {
  date: Date;
  upper: number;
  middle: number;
  lower: number;
}

export interface PriceData {
  date: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

/**
 * Calculate Simple Moving Average (SMA)
 */
export function calculateSMA(data: PriceData[], period: number): IndicatorResult[] {
  if (data.length < period) return [];
  
  const results: IndicatorResult[] = [];
  
  for (let i = period - 1; i < data.length; i++) {
    const sum = data
      .slice(i - period + 1, i + 1)
      .reduce((acc, d) => acc + d.close, 0);
    
    results.push({
      date: data[i].date,
      value: sum / period
    });
  }
  
  return results;
}

/**
 * Calculate Exponential Moving Average (EMA)
 */
export function calculateEMA(data: PriceData[], period: number): IndicatorResult[] {
  if (data.length < period) return [];
  
  const results: IndicatorResult[] = [];
  const multiplier = 2 / (period + 1);
  
  // First EMA value is the SMA
  const firstSMA = data.slice(0, period).reduce((acc, d) => acc + d.close, 0) / period;
  results.push({ date: data[period - 1].date, value: firstSMA });
  
  // Calculate subsequent EMA values
  for (let i = period; i < data.length; i++) {
    const prevEMA = results[results.length - 1].value;
    const currentEMA = (data[i].close - prevEMA) * multiplier + prevEMA;
    results.push({ date: data[i].date, value: currentEMA });
  }
  
  return results;
}

/**
 * Calculate Relative Strength Index (RSI)
 */
export function calculateRSI(data: PriceData[], period: number = 14): IndicatorResult[] {
  if (data.length < period + 1) return [];
  
  const results: IndicatorResult[] = [];
  const gains: number[] = [];
  const losses: number[] = [];
  
  // Calculate price changes
  for (let i = 1; i < data.length; i++) {
    const change = data[i].close - data[i - 1].close;
    gains.push(change > 0 ? change : 0);
    losses.push(change < 0 ? Math.abs(change) : 0);
  }
  
  // First RSI value uses simple average
  let avgGain = gains.slice(0, period).reduce((a, b) => a + b, 0) / period;
  let avgLoss = losses.slice(0, period).reduce((a, b) => a + b, 0) / period;
  
  if (avgLoss === 0) {
    results.push({ date: data[period].date, value: 100 });
  } else {
    const rs = avgGain / avgLoss;
    results.push({ date: data[period].date, value: 100 - (100 / (1 + rs)) });
  }
  
  // Calculate subsequent RSI values using smoothed averages
  for (let i = period; i < gains.length; i++) {
    avgGain = (avgGain * (period - 1) + gains[i]) / period;
    avgLoss = (avgLoss * (period - 1) + losses[i]) / period;
    
    if (avgLoss === 0) {
      results.push({ date: data[i + 1].date, value: 100 });
    } else {
      const rs = avgGain / avgLoss;
      results.push({ date: data[i + 1].date, value: 100 - (100 / (1 + rs)) });
    }
  }
  
  return results;
}

/**
 * Calculate MACD (Moving Average Convergence Divergence)
 */
export function calculateMACD(
  data: PriceData[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
): MACDResult[] {
  const fastEMA = calculateEMA(data, fastPeriod);
  const slowEMA = calculateEMA(data, slowPeriod);
  
  if (fastEMA.length === 0 || slowEMA.length === 0) return [];
  
  // Align the EMAs
  const startIndex = slowPeriod - fastPeriod;
  const macdLine: IndicatorResult[] = [];
  
  for (let i = 0; i < slowEMA.length; i++) {
    const fastValue = fastEMA[i + startIndex];
    const slowValue = slowEMA[i];
    
    if (fastValue && slowValue) {
      macdLine.push({
        date: slowValue.date,
        value: fastValue.value - slowValue.value
      });
    }
  }
  
  // Calculate signal line (EMA of MACD line)
  const macdPrices: PriceData[] = macdLine.map(m => ({
    date: m.date,
    open: m.value,
    high: m.value,
    low: m.value,
    close: m.value,
    volume: 0
  }));
  
  const signalLine = calculateEMA(macdPrices, signalPeriod);
  
  // Combine into results
  const results: MACDResult[] = [];
  const signalStartIndex = macdLine.length - signalLine.length;
  
  for (let i = 0; i < signalLine.length; i++) {
    const macd = macdLine[i + signalStartIndex];
    const signal = signalLine[i];
    
    results.push({
      date: signal.date,
      macd: macd.value,
      signal: signal.value,
      histogram: macd.value - signal.value
    });
  }
  
  return results;
}

/**
 * Calculate Bollinger Bands
 */
export function calculateBollingerBands(
  data: PriceData[],
  period: number = 20,
  stdDevMultiplier: number = 2
): BollingerBandsResult[] {
  if (data.length < period) return [];
  
  const results: BollingerBandsResult[] = [];
  const sma = calculateSMA(data, period);
  
  for (let i = period - 1; i < data.length; i++) {
    const prices = data.slice(i - period + 1, i + 1).map(d => d.close);
    const mean = sma[i - period + 1].value;
    
    // Calculate standard deviation
    const squaredDiffs = prices.map(p => Math.pow(p - mean, 2));
    const avgSquaredDiff = squaredDiffs.reduce((a, b) => a + b, 0) / period;
    const stdDev = Math.sqrt(avgSquaredDiff);
    
    results.push({
      date: data[i].date,
      upper: mean + stdDevMultiplier * stdDev,
      middle: mean,
      lower: mean - stdDevMultiplier * stdDev
    });
  }
  
  return results;
}

/**
 * Calculate Average True Range (ATR)
 */
export function calculateATR(data: PriceData[], period: number = 14): IndicatorResult[] {
  if (data.length < period + 1) return [];
  
  const trueRanges: number[] = [];
  
  for (let i = 1; i < data.length; i++) {
    const high = data[i].high;
    const low = data[i].low;
    const prevClose = data[i - 1].close;
    
    const tr = Math.max(
      high - low,
      Math.abs(high - prevClose),
      Math.abs(low - prevClose)
    );
    trueRanges.push(tr);
  }
  
  const results: IndicatorResult[] = [];
  
  // First ATR is simple average
  let atr = trueRanges.slice(0, period).reduce((a, b) => a + b, 0) / period;
  results.push({ date: data[period].date, value: atr });
  
  // Subsequent ATR values use smoothing
  for (let i = period; i < trueRanges.length; i++) {
    atr = (atr * (period - 1) + trueRanges[i]) / period;
    results.push({ date: data[i + 1].date, value: atr });
  }
  
  return results;
}

/**
 * Calculate Stochastic Oscillator
 */
export function calculateStochastic(
  data: PriceData[],
  kPeriod: number = 14,
  dPeriod: number = 3
): { k: IndicatorResult[]; d: IndicatorResult[] } {
  if (data.length < kPeriod) return { k: [], d: [] };
  
  const kValues: IndicatorResult[] = [];
  
  for (let i = kPeriod - 1; i < data.length; i++) {
    const period = data.slice(i - kPeriod + 1, i + 1);
    const highestHigh = Math.max(...period.map(d => d.high));
    const lowestLow = Math.min(...period.map(d => d.low));
    const currentClose = data[i].close;
    
    const k = highestHigh === lowestLow 
      ? 50 
      : ((currentClose - lowestLow) / (highestHigh - lowestLow)) * 100;
    
    kValues.push({ date: data[i].date, value: k });
  }
  
  // Calculate %D (SMA of %K)
  const dValues: IndicatorResult[] = [];
  
  for (let i = dPeriod - 1; i < kValues.length; i++) {
    const sum = kValues.slice(i - dPeriod + 1, i + 1).reduce((acc, v) => acc + v.value, 0);
    dValues.push({ date: kValues[i].date, value: sum / dPeriod });
  }
  
  return { k: kValues, d: dValues };
}

/**
 * Calculate On-Balance Volume (OBV)
 */
export function calculateOBV(data: PriceData[]): IndicatorResult[] {
  if (data.length < 2) return [];
  
  const results: IndicatorResult[] = [];
  let obv = 0;
  
  results.push({ date: data[0].date, value: data[0].volume });
  obv = data[0].volume;
  
  for (let i = 1; i < data.length; i++) {
    if (data[i].close > data[i - 1].close) {
      obv += data[i].volume;
    } else if (data[i].close < data[i - 1].close) {
      obv -= data[i].volume;
    }
    // If close === prev close, OBV stays the same
    
    results.push({ date: data[i].date, value: obv });
  }
  
  return results;
}

/**
 * Get RSI interpretation
 */
export function interpretRSI(value: number): { signal: string; strength: string; color: string } {
  if (value >= 70) {
    return { signal: 'Overbought', strength: 'Sell signal', color: 'text-loss' };
  } else if (value <= 30) {
    return { signal: 'Oversold', strength: 'Buy signal', color: 'text-gain' };
  } else if (value >= 60) {
    return { signal: 'Bullish', strength: 'Moderate', color: 'text-gain' };
  } else if (value <= 40) {
    return { signal: 'Bearish', strength: 'Moderate', color: 'text-loss' };
  }
  return { signal: 'Neutral', strength: 'No clear signal', color: 'text-muted-foreground' };
}

/**
 * Get MACD interpretation
 */
export function interpretMACD(macd: number, signal: number, histogram: number): { 
  signal: string; 
  strength: string; 
  color: string 
} {
  if (histogram > 0 && macd > signal) {
    return { signal: 'Bullish', strength: histogram > 0.5 ? 'Strong' : 'Moderate', color: 'text-gain' };
  } else if (histogram < 0 && macd < signal) {
    return { signal: 'Bearish', strength: histogram < -0.5 ? 'Strong' : 'Moderate', color: 'text-loss' };
  }
  return { signal: 'Neutral', strength: 'Consolidating', color: 'text-muted-foreground' };
}

/**
 * Calculate support and resistance levels
 */
export function calculateSupportResistance(data: PriceData[], lookback: number = 20): {
  support: number[];
  resistance: number[];
} {
  const recentData = data.slice(-lookback);
  const highs = recentData.map(d => d.high);
  const lows = recentData.map(d => d.low);
  
  // Find local maxima and minima
  const resistance: number[] = [];
  const support: number[] = [];
  
  for (let i = 1; i < highs.length - 1; i++) {
    // Local high
    if (highs[i] > highs[i - 1] && highs[i] > highs[i + 1]) {
      resistance.push(highs[i]);
    }
    // Local low
    if (lows[i] < lows[i - 1] && lows[i] < lows[i + 1]) {
      support.push(lows[i]);
    }
  }
  
  // Sort and take top 3 levels
  resistance.sort((a, b) => b - a);
  support.sort((a, b) => a - b);
  
  return {
    resistance: resistance.slice(0, 3),
    support: support.slice(0, 3)
  };
}
