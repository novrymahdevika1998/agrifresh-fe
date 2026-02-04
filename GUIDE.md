# AgriFresh Dashboard - Handover Guide

> **Project**: Grain Silo Monitoring Dashboard  
> **Purpose**: Real-time monitoring of grain storage conditions to prevent spoilage  
> **Target Users**: Non-technical logistics and warehouse staff at AgriFresh

---

## 1. Technical Handover

### 1.1 Tech Stack & Justification

| Technology | Version | Purpose | Why This Choice |
|------------|---------|---------|-----------------|
| **Next.js** | 14.2.5 | React framework with App Router | Server-side rendering, API routes, and excellent TypeScript support |
| **TypeScript** | 5.x | Type safety | Prevents runtime errors, improves IDE autocomplete, better team collaboration |
| **Tailwind CSS** | 3.4.4 | Utility-first styling | Rapid UI development, consistent design system, minimal CSS file overhead |
| **Recharts** | 2.12.7 | Data visualization | Lightweight, React-native, easy to customize for time-series data |
| **Lucide React** | 0.400.0 | Icons | Clean, consistent icon set with good accessibility support |

**Architecture Decision**: Single-page dashboard (SPA behavior) with client-side data fetching. The dashboard auto-refreshes every 30 seconds to simulate real-time monitoring without requiring WebSocket infrastructure.

### 1.2 Setup Instructions

#### Prerequisites
- Node.js 18+ 
- Backend API running (see API section below)

#### Installation Steps

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.local.example .env.local
# Edit .env.local and set your API URL:
# NEXT_PUBLIC_API_URL=http://localhost:3000/api

# 3. Run development server
npm run dev

# 4. Open browser
# Navigate to http://localhost:3001
```

#### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | Yes | - | Backend API base URL (must be publicly accessible in production) |

#### Production Build

```bash
npm run build
# Output: .next/ folder - deploy to Vercel, Netlify, or any Node.js host
```

### 1.3 API Integration

The dashboard expects a REST API with these endpoints:

| Endpoint | Method | Response | Description |
|----------|--------|----------|-------------|
| `/api/silos` | GET | `Silo[]` | All silos with latest reading |
| `/api/silos/:siloNumber` | GET | `SiloDetails` | Silo with 24h statistics |
| `/api/silos/:siloNumber/readings` | GET | `ReadingsResponse` | Paginated sensor readings |
| `/api/silos/:siloNumber/latest` | GET | `SensorReading` | Most recent reading only |
| `/api/silos/:siloNumber/analytics` | GET | `AnalyticsData[]` | Hourly averages for charts |

**Query Parameters for `/readings`**:
- `limit`: Number of records (default: 24)
- `offset`: Pagination offset

### 1.4 Project Structure

```
app/
├── layout.tsx          # Root layout with metadata
├── page.tsx            # Main dashboard (client component)
└── globals.css         # Tailwind imports + custom styles

components/
├── Header.tsx          # Top bar with refresh button
├── StatsCard.tsx       # Dashboard summary cards
├── SiloCard.tsx        # Individual silo status card
├── SiloDetail.tsx      # Detailed statistics panel
├── SiloChart.tsx       # 24-hour trend chart (Recharts)
├── ReadingsTable.tsx   # Recent readings table
└── index.ts            # Barrel exports

lib/
├── api.ts              # API client functions
└── data.ts             # Business logic + data utilities

types/
└── index.ts            # TypeScript interfaces

public/                 # Static assets
```

---

## 2. Business Logic & Assumptions

### 2.1 Data Quality Issues & Handling

The sensor data contains various error patterns that must be handled gracefully:

#### Error Types Encountered

| Error Pattern | Example | Source |
|---------------|---------|--------|
| String error codes | `"ERR"`, `"9999"` | Sensor malfunction |
| Missing/null values | `null`, `undefined` | Communication timeout |
| Out-of-range values | Temperature > 100°C | Sensor calibration issues |

#### How Errors Are Handled

**1. API Layer (Backend Responsibility)**
- The backend API parses raw sensor data and converts errors to `null` values
- API marks erroneous records with `isError: true` flag
- Original raw value preserved in `rawValue` field for audit purposes

**2. Frontend Data Model**
```typescript
interface SensorReading {
  id: number;
  timestamp: string;
  temperature: number | null;  // null when error/missing
  humidity: number | null;     // null when error/missing
  isError: boolean;            // true if original data had error
  rawValue?: string | null;    // original raw value for debugging
}
```

**3. UI Handling Strategy**

| Scenario | UI Display | Rationale |
|----------|------------|-----------|
| `temperature: null` | Shows `--` | Prevents displaying invalid numbers that could mislead users |
| `isError: true` | Light red background row in table (`bg-red-50/30`) | Visual indicator without alarming users for old errors |
| No readings at all | "No sensor data available" message with `Activity` icon | Clear communication of data gap |
| Statistics with nulls | Excludes from avg/min/max calculations | Prevents skewed statistics |

**Code Example** (from `SiloCard.tsx`):
```typescript
<p className="text-2xl font-bold text-gray-900">
  {reading.temperature !== null && reading.temperature !== undefined 
    ? `${reading.temperature.toFixed(1)}°` 
    : '--'}
</p>
```

#### Why This Approach?

1. **Graceful Degradation**: Dashboard remains functional even with partial data
2. **Transparency**: Users can see *that* data is missing without being alarmed by fake values
3. **Audit Trail**: `rawValue` and `isError` preserve evidence for troubleshooting
4. **Non-Technical Users**: `--` is universally understood as "no data" without requiring error code knowledge

### 2.2 Alert System & Thresholds

#### Alert Thresholds

| Metric | Normal | Warning (Yellow) | Critical (Red) |
|--------|--------|------------------|----------------|
| **Temperature** | < 25°C | ≥ 25°C | ≥ 30°C |
| **Humidity** | < 70% | ≥ 70% | ≥ 85% |

#### Special Case: Combined Warning
If **both** temperature AND humidity are in warning state simultaneously → escalated to **Critical** status.

```typescript
// From lib/data.ts
if (isTempCritical || isHumidityCritical || (isTempWarning && isHumidityWarning)) {
  return 'critical';
}
```

#### Threshold Justification

| Threshold | Scientific Basis |
|-----------|------------------|
| **30°C Temp Critical** | Grain spoilage microorganisms (mold, fungi) accelerate reproduction above 30°C |
| **25°C Temp Warning** | Early indicator - allows preventive action before critical threshold |
| **85% Humidity Critical** | High risk of condensation and mold growth in stored grain |
| **70% Humidity Warning** | Relative humidity where grain begins absorbing moisture from air |
| **Combined Warning → Critical** | High temp + high humidity = exponential spoilage risk (mold germination) |

#### Alert UI Components

1. **Dashboard Banner**: Critical silos listed at top of page with red alert box
2. **Silo Cards**: Color-coded borders and status badges (Green/Amber/Red)
3. **Chart Reference Lines**: Dashed lines at critical thresholds (30°C, 85%)
4. **Readings Table**: Status icons per row; error rows highlighted

#### Status Display Mapping

| Status | User-Facing Label | Color | Action Required |
|--------|-------------------|-------|-----------------|
| `normal` | "Healthy" | Green | None - routine monitoring |
| `warning` | "Attention Needed" | Amber | Monitor closely, check again in 1 hour |
| `critical` | "SPOILAGE RISK" | Red | **Immediate action** - inspect silo, ventilation/fans |

### 2.3 Key Assumptions

1. **Data Freshness**: Readings are assumed to be chronologically ordered; chart sorts by timestamp to ensure correct display
2. **Auto-Refresh**: 30-second interval balances real-time feel with API load
3. **Time Display**: All timestamps displayed in user's local browser timezone
4. **Offline Resilience**: If API fails, dashboard shows last known data with connection error banner
5. **Mobile First**: Cards stack vertically on mobile; charts remain readable at 320px width

---

## 3. Quick Reference

### Running Locally
```bash
npm install && npm run dev
```

### Common Issues

| Issue | Solution |
|-------|----------|
| "Failed to connect to API server" | Check `NEXT_PUBLIC_API_URL` in `.env.local` and ensure backend is running |
| Chart shows no data | Verify silo has readings in database; check browser console for API errors |
| Styles not loading | Ensure Tailwind is configured correctly; restart dev server |

### Environment Variables for Deployment
```bash
# Production example
NEXT_PUBLIC_API_URL=https://api.agrifresh.com/api
```

---

## 4. Demo Video
Watch the demo video [here](https://www.loom.com/share/dad35fd0e44a419a9443c147d3d01870).
---

*Document Version: 1.0*  
*Last Updated: 2026-02-04*
