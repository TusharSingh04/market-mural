# 📈 Market Mural

**Market Mural** is a TypeScript-based interactive financial dashboard that visualizes **historical volatility**, **liquidity**, and **performance trends** of financial instruments using an intuitive calendar-based UI. It fetches **real-time crypto market data from Binance** and enables users to explore trends across day, week, and month views.

---

## 🚀 Features

- 📅 Interactive calendar for selecting time periods
- 📊 Dynamic charts for volatility, liquidity, and performance
- 🔄 View toggles (daily/weekly/monthly)
- 💡 Tooltip-based insights on hover
- ⚙️ Modular TypeScript components
- **Binance Public API** (real-time crypto market data)

---

## 🛠️ Tech Stack

- **React + TypeScript**
- **Vite** for fast builds and hot reload
- **Tailwind CSS** for utility-first styling
- **Recharts** for data visualization
- **date-fns** for date manipulation
- **Supabase** for backend/auth integration (optional)

---
## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/TusharSingh04/market-mural.git
cd market-mural
```
2. Install Dependencies
```bash
npm install
```
3. Run the Development Server
```bash
npm run dev
```

🔄 **Real-time Binance API Integration**

Market Mural fetches live crypto data from the Binance public API, such as:

 Latest ticker prices

 Historical candlestick (kline) data

 Volume and liquidity metrics

🌟 Potential Enhancements

Theme support (dark/light mode)

Data export options (CSV, PNG)

Enhanced filtering and zoom
