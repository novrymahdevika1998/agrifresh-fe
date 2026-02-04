# AgriFresh Dashboard

A modern, minimalist web application dashboard for monitoring grain silo sensor data. Designed for non-technical users to easily identify grain spoilage risks caused by high heat or humidity.

## Features

- **Real-time Monitoring**: Live temperature and humidity readings from all silos
- **Visual Alerts**: Color-coded status indicators (Healthy, Attention, Critical)
- **24-Hour Trends**: Interactive charts showing historical data
- **Spoilage Detection**: Automatic alerts when temperature ≥30°C or humidity ≥85%
- **Auto-refresh**: Data updates every 30 seconds automatically
- **Mobile Responsive**: Works on desktop, tablet, and mobile devices

## Tech Stack

- Next.js 13 (App Router)
- TypeScript
- Tailwind CSS
- Recharts (for data visualization)
- Lucide React (icons)

## Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Backend API running (see API endpoints below)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
```bash
cp .env.local.example .env.local
# Edit .env.local to set your API URL
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3001](http://localhost:3001) in your browser.

## API Integration

The dashboard expects a REST API at the configured `NEXT_PUBLIC_API_URL` with these endpoints:

| Endpoint | Description |
|----------|-------------|
| `GET /api/silos` | Get all silos |
| `GET /api/silos/:siloNumber` | Get silo details with statistics |
| `GET /api/silos/:siloNumber/readings?limit=&offset=` | Get sensor readings |
| `GET /api/silos/:siloNumber/latest` | Get latest reading |
| `GET /api/silos/:siloNumber/analytics` | Get hourly analytics |

## Alert Thresholds

| Metric | Warning | Critical |
|--------|---------|----------|
| Temperature | ≥25°C | ≥30°C |
| Humidity | ≥70% | ≥85% |

Critical alerts indicate immediate spoilage risk and require urgent action.

## Project Structure

```
app/
├── layout.tsx      # Root layout
├── page.tsx        # Main dashboard page
└── globals.css     # Global styles
components/
├── Header.tsx      # Top navigation bar
├── StatsCard.tsx   # Statistics cards
├── SiloCard.tsx    # Individual silo status card
├── SiloChart.tsx   # Historical data chart
└── index.ts        # Component exports
lib/
├── api.ts          # API client functions
└── data.ts         # Data utilities
 types/
└── index.ts        # TypeScript types
```

## Building for Production

```bash
npm run build
```

This creates an optimized production build in the `.next/` folder.

## Deployment

Deploy to Vercel:
```bash
npm i -g vercel
vercel
```

Or deploy to any platform that supports Next.js.

---

Built for AgriFresh to save grain from spoilage. 🌾
