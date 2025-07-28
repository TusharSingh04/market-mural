// Binance API service for real-time crypto data
export interface CryptoData {
  symbol: string;
  price: number;
  priceChange: number;
  priceChangePercent: number;
  volume: number;
  high: number;
  low: number;
  open: number;
  close: number;
  timestamp: number;
}

export interface OrderBookData {
  symbol: string;
  bids: [string, string][];
  asks: [string, string][];
  lastUpdateId: number;
}

export interface KlineData {
  openTime: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  closeTime: number;
  quoteVolume: number;
  trades: number;
  buyBaseVolume: number;
  buyQuoteVolume: number;
}

class BinanceApiService {
  private baseUrl = 'https://api.binance.com/api/v3';

  async getTicker24hr(symbol?: string): Promise<CryptoData[]> {
    try {
      const url = symbol 
        ? `${this.baseUrl}/ticker/24hr?symbol=${symbol}`
        : `${this.baseUrl}/ticker/24hr`;
      
      const response = await fetch(url);
      const data = await response.json();
      
      const results = Array.isArray(data) ? data : [data];
      
      return results.map((item: any) => ({
        symbol: item.symbol,
        price: parseFloat(item.lastPrice),
        priceChange: parseFloat(item.priceChange),
        priceChangePercent: parseFloat(item.priceChangePercent),
        volume: parseFloat(item.volume),
        high: parseFloat(item.highPrice),
        low: parseFloat(item.lowPrice),
        open: parseFloat(item.openPrice),
        close: parseFloat(item.lastPrice),
        timestamp: Date.now()
      }));
    } catch (error) {
      console.error('Error fetching ticker data:', error);
      return this.getMockData(symbol);
    }
  }

  async getOrderBook(symbol: string, limit: number = 100): Promise<OrderBookData> {
    try {
      const response = await fetch(`${this.baseUrl}/depth?symbol=${symbol}&limit=${limit}`);
      const data = await response.json();
      
      return {
        symbol,
        bids: data.bids,
        asks: data.asks,
        lastUpdateId: data.lastUpdateId
      };
    } catch (error) {
      console.error('Error fetching order book:', error);
      return this.getMockOrderBook(symbol);
    }
  }

  async getKlineData(
    symbol: string, 
    interval: string = '1d', 
    startTime?: number, 
    endTime?: number,
    limit: number = 500
  ): Promise<KlineData[]> {
    try {
      let url = `${this.baseUrl}/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`;
      if (startTime) url += `&startTime=${startTime}`;
      if (endTime) url += `&endTime=${endTime}`;
      
      const response = await fetch(url);
      const data = await response.json();
      
      return data.map((kline: any[]) => ({
        openTime: kline[0],
        open: parseFloat(kline[1]),
        high: parseFloat(kline[2]),
        low: parseFloat(kline[3]),
        close: parseFloat(kline[4]),
        volume: parseFloat(kline[5]),
        closeTime: kline[6],
        quoteVolume: parseFloat(kline[7]),
        trades: kline[8],
        buyBaseVolume: parseFloat(kline[9]),
        buyQuoteVolume: parseFloat(kline[10])
      }));
    } catch (error) {
      console.error('Error fetching kline data:', error);
      return this.getMockKlineData(symbol, limit);
    }
  }

  // Calculate volatility from kline data
  calculateVolatility(klineData: KlineData[]): number {
    if (klineData.length < 2) return 0;
    
    const returns = klineData.slice(1).map((current, index) => {
      const previous = klineData[index];
      return Math.log(current.close / previous.close);
    });
    
    const mean = returns.reduce((sum, ret) => sum + ret, 0) / returns.length;
    const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - mean, 2), 0) / returns.length;
    
    return Math.sqrt(variance) * Math.sqrt(365) * 100; // Annualized volatility %
  }

  // Calculate liquidity score from order book
  calculateLiquidity(orderBook: OrderBookData): number {
    const bidDepth = orderBook.bids.slice(0, 10).reduce((sum, [price, quantity]) => 
      sum + parseFloat(price) * parseFloat(quantity), 0);
    const askDepth = orderBook.asks.slice(0, 10).reduce((sum, [price, quantity]) => 
      sum + parseFloat(price) * parseFloat(quantity), 0);
    
    return (bidDepth + askDepth) / 2;
  }

  // Mock data for demo purposes
  private getMockData(symbol?: string): CryptoData[] {
    const symbols = symbol ? [symbol] : ['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'ADAUSDT', 'SOLUSDT'];
    
    return symbols.map(sym => ({
      symbol: sym,
      price: 30000 + Math.random() * 40000,
      priceChange: (Math.random() - 0.5) * 2000,
      priceChangePercent: (Math.random() - 0.5) * 10,
      volume: Math.random() * 1000000,
      high: 32000 + Math.random() * 40000,
      low: 28000 + Math.random() * 40000,
      open: 30000 + Math.random() * 40000,
      close: 30000 + Math.random() * 40000,
      timestamp: Date.now()
    }));
  }

  private getMockOrderBook(symbol: string): OrderBookData {
    const basePrice = 30000;
    const bids: [string, string][] = [];
    const asks: [string, string][] = [];
    
    for (let i = 0; i < 20; i++) {
      bids.push([
        (basePrice - i * 10).toString(),
        (Math.random() * 10).toFixed(6)
      ]);
      asks.push([
        (basePrice + i * 10).toString(),
        (Math.random() * 10).toFixed(6)
      ]);
    }
    
    return {
      symbol,
      bids,
      asks,
      lastUpdateId: Date.now()
    };
  }

  private getMockKlineData(symbol: string, limit: number): KlineData[] {
    const data: KlineData[] = [];
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    
    for (let i = limit - 1; i >= 0; i--) {
      const timestamp = now - (i * dayMs);
      const basePrice = 30000 + Math.random() * 20000;
      const open = basePrice + (Math.random() - 0.5) * 1000;
      const close = open + (Math.random() - 0.5) * 2000;
      const high = Math.max(open, close) + Math.random() * 500;
      const low = Math.min(open, close) - Math.random() * 500;
      
      data.push({
        openTime: timestamp,
        open,
        high,
        low,
        close,
        volume: Math.random() * 1000,
        closeTime: timestamp + dayMs - 1,
        quoteVolume: Math.random() * 30000000,
        trades: Math.floor(Math.random() * 10000),
        buyBaseVolume: Math.random() * 500,
        buyQuoteVolume: Math.random() * 15000000
      });
    }
    
    return data;
  }
}

export const binanceApi = new BinanceApiService();