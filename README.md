# Cryptic.

Cryptic is a high-performance real-time cryptocurrency analytics terminal and dashboard built for modern web standards. It delivers real-time market intelligence, interactive technical charting, and live transaction streams to enable retail traders and developers to monitor global asset metrics in a low-latency environment.

This project was built from the ground up as a **Major College Capstone Project** in Computer Science & Engineering.

---

## 📋 Table of Contents

1. [✨ Introduction](#-introduction)
2. [⚙️ Architecture & Tech Stack](#-architecture--tech-stack)
3. [🔋 Key Features](#-key-features)
4. [🛠️ Installation & Setup](#%EF%B8%8F-installation--setup)
5. [📈 Real-Time Pipeline](#-real-time-pipeline)
6. [🎓 Project Highlights](#-project-highlights)

---

## ✨ Introduction

**Cryptic** is designed as a single-page interactive portal showing the real-time heartbeat of global financial digital assets. Using CoinGecko's REST endpoints paired with real-time WebSocket feeds, the application constructs live trade feeds, active orderbook structures, and interactive **TradingView Lightweight Candlestick Charts** directly in the browser.

Optimized with a highly responsive, modern dark-themed user interface, Cryptic ensures retail analysts can discover trending tokens, research advanced exchange pairings, and run smart fiat conversions seamlessly.

---

## ⚙️ Architecture & Tech Stack

The system architecture leverages a decoupled modern full-stack approach optimized for performance and type-safety:

- **Core Framework**: [Next.js 16](https://nextjs.org) (React 19 Server & Client Components)
- **Programming Language**: [TypeScript](https://www.typescriptlang.org) (Strict type definitions for safe compilation)
- **Styling Engine**: [Tailwind CSS v4](https://tailwindcss.com) (Ultrafast CSS compilation)
- **Design System & Components**: [Shadcn UI](https://ui.shadcn.com) & [Radix Primitives](https://www.radix-ui.com)
- **Interactive Visualizations**: [TradingView Lightweight Charts](https://www.tradingview.com/lightweight-charts) (High-performance HTML5 Canvas rendering)
- **API & Live Streams**: [CoinGecko REST v3 API](https://www.coingecko.com) & WebSockets

---

## 🔋 Key Features

- **📊 Comprehensive Market Screener**: Dynamic tracking of global statistics (market cap, trading volumes, BTC/ETH dominance) and sortable token discovery lists.
- **📈 Advanced OHLCV Charts**: Live TradingView Candlestick Visualizer that renders historical and current timeframes with surgical precision.
- **⚡ Live Trade Streams**: Sub-second trade transaction flows and orderbook simulation utilizing continuous low-latency WebSockets.
- **💱 Multi-Currency Converter**: Compute real-time values of digital assets across standard global fiats and peer cryptocurrencies.
- **🔍 Global Omnibar (Ctrl + K)**: Fuzzy-search modal that scans, matches, and navigates instantly to specific token detail pages.
- **🗂️ Pairs & Exchanges Aggregator**: Deep dive into trade context by listing active exchange order books and pool networks (GeckoTerminal).

---

## 🛠️ Installation & Setup

### Prerequisites

Ensure you have the following packages installed:

- [Node.js v20+](https://nodejs.org)
- [npm](https://www.npmjs.com) or [pnpm](https://pnpm.io)
- [Git](https://git-scm.com)

### 1. Clone the Codebase

```bash
git clone https://github.com/rishav-dhiman/cryptic.git
cd cryptic
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment variables

Create a `.env` file in the project root:

```env
COINGECKO_BASE_URL=https://api.coingecko.com/api/v3
COINGECKO_API_KEY=your_coingecko_api_key

NEXT_PUBLIC_COINGECKO_WEBSOCKET_URL=wss://feed.coingecko.com/
```

### 4. Boot Dev Server

```bash
npm run dev
```

Open `http://localhost:3000` to view the interface.

---

## 📈 Real-Time Pipeline

The dashboard maintains state sync across two active channels:

1. **Polling Fallback (REST)**: Runs behind a custom Server Action cache mapping standard asset endpoints with dynamic Time-To-Live (TTL) strategies to protect API limits.
2. **Push Stream (WebSockets)**: An active custom hook (`useCoinGeckoWebSocket`) handles network subscription protocols to push sub-second pricing mutations and trades directly to client screens.

---

## 🎓 Project Highlights

As a major college project, Cryptic stands out in several computer science categories:

- **State Optimization**: Avoids expensive re-renders on continuous high-frequency updates by isolation of real-time trade components.
- **Resilient Fallbacks**: Employs robust server boundaries and safe fallback schemas to handle transient network interruptions or missing third-party API properties gracefully.
- **Optimized Bundles**: Leverages Webpack build optimizations to ensure small client payloads and instantaneous load times.
