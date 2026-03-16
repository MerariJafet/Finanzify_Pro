<div align="center">

<img src="https://img.shields.io/badge/version-1.0.0-6366f1?style=for-the-badge&logo=semver&logoColor=white" />
<img src="https://img.shields.io/badge/license-MIT-10b981?style=for-the-badge" />
<img src="https://img.shields.io/badge/React-18-61dafb?style=for-the-badge&logo=react&logoColor=white" />
<img src="https://img.shields.io/badge/TypeScript-5-3178c6?style=for-the-badge&logo=typescript&logoColor=white" />
<img src="https://img.shields.io/badge/Node.js-22-339933?style=for-the-badge&logo=node.js&logoColor=white" />
<img src="https://img.shields.io/badge/built_with-MAVIM_v3-8b5cf6?style=for-the-badge" />

<br/><br/>

<h1>💎 Finanzify Pro</h1>
<h3>Premium Enterprise-Grade Expense Control — Full Stack, Open Source</h3>

<p>
  <strong>Bento-Grid Dashboard · AI Cash Flow Prediction · Multi-Currency · Glassmorphism UI · Web Audio Feedback</strong>
</p>

<br/>

> **A production-ready personal finance SaaS built with React 18, TypeScript, Express, and SQLite — featuring cinematic animations, spring physics, and an AI prediction engine. All in ~3,000 lines of clean, modular code.**

<br/>

[![⭐ Star this repo](https://img.shields.io/github/stars/MerariJafet/Finanzify_Pro?style=social)](https://github.com/MerariJafet/Finanzify_Pro/stargazers)
[![🍴 Fork](https://img.shields.io/github/forks/MerariJafet/Finanzify_Pro?style=social)](https://github.com/MerariJafet/Finanzify_Pro/fork)

</div>

---

## ✨ Why Finanzify Pro?

Most finance apps are either too simple (just a spreadsheet) or too complex (enterprise bloat). **Finanzify Pro hits the sweet spot** — it's a fully functional, visually stunning SaaS you can deploy today, fork as a boilerplate, or use as a portfolio piece.

Built following the **[MAVIM v3.0 methodology](https://github.com/MerariJafet/MAVIM)** — a 12-SOP engineering framework for AI-assisted production software.

---

## 🚀 Features

### 🎨 Ultra-High-Fidelity UI
- **Glassmorphism Design System** — layered glass cards with inner gradients, gradient borders, and radial glows
- **Spring Physics Animations** — every card entrance, page transition, and interaction powered by Framer Motion
- **Bento-Grid Dashboard** — magazine-style 12-column grid with 8 intelligent panels
- **Cinematic Micro-interactions** — hover lifts, type-color borders, stagger animations

### 📊 Real-Time Dashboard
- **Interactive Spending Charts** — toggle between Area and Bar views (Recharts)
- **AI Cash Flow Prediction** — weighted moving average + linear regression with confidence bands
- **Quick Stats** — animated counters for Balance, Income, Expenses, Net Savings
- **Category Breakdown** — progress bars per spending category
- **Budget Tracker** — visual budget vs. actual comparison
- **Currency Widget** — live multi-currency switcher

### 💸 Transaction Management
- **Full CRUD** — add, edit, delete with optimistic UI updates
- **Income/Expense Toggle** — smart form that filters categories by type
- **Search & Filter** — by description, category, currency, date range
- **Paginated List** — server-side pagination with smooth transitions
- **Type-coded Cards** — left-border accent (green = income, red = expense)

### 🌍 Multi-Currency Engine
- **5 Currencies** — USD 🇺🇸, EUR 🇪🇺, MXN 🇲🇽, GBP 🇬🇧, JPY 🇯🇵
- **One-click conversion** — all values update instantly across the dashboard
- **Per-transaction currency** — each transaction stores its own currency

### 🤖 AI Prediction Engine
- **Weighted Moving Average** — recent data carries more weight
- **Linear Regression Trend** — detects spending trends over time
- **Confidence Intervals** — upper/lower bound shading on the chart
- **30-day forward projection** — actionable cash flow forecast

### 📄 Reports & Export
- **3-tab Reports page** — Overview (Pie), By Category (Table), Monthly Trend (Bar)
- **PDF Export** — dark-themed jsPDF report with summary table
- **CSV Export** — native JS, no dependencies
- **Date range picker** — with 1M / 3M / 6M presets

### 🔊 Sensory Feedback (Web Audio API)
- **No external library** — pure Web Audio API oscillators
- Chime (transaction added) · Success chord · Error buzz · Navigation click · Delete tone

### 🔐 Authentication
- **JWT + bcryptjs** — secure token-based auth
- **Zustand persistent store** — auth state survives page refresh
- **Protected routes** — all API endpoints require valid JWT

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 + TypeScript + Vite |
| **Animations** | Framer Motion (spring physics) |
| **Charts** | Recharts |
| **Styling** | Tailwind CSS v3 + Custom CSS (Glassmorphism) |
| **State** | Zustand (persisted) |
| **Backend** | Express.js + TypeScript |
| **Database** | SQLite via better-sqlite3 |
| **Auth** | JWT + bcryptjs |
| **Runtime** | Node.js 22 |
| **Methodology** | MAVIM v3.0 |

---

## ⚡ Quick Start

### Prerequisites
- Node.js 18+
- npm 9+

### 1. Clone & Install

```bash
git clone https://github.com/MerariJafet/Finanzify_Pro.git
cd Finanzify_Pro
npm run install:all
```

### 2. Start Development Servers

```bash
npm run dev
```

This starts both servers concurrently:
- **Frontend** → `http://localhost:5173`
- **Backend API** → `http://localhost:3001`

### 3. Login with Demo Account

```
Email:    demo@finanzify.pro
Password: Demo2024!
```

> The demo account includes **64 pre-seeded transactions** across 6 months in USD, EUR, and MXN — ready for an immediate demo.

---

## 📁 Project Structure

```
Finanzify_Pro/
├── client/                     # React + Vite frontend
│   └── src/
│       ├── components/
│       │   ├── Auth/           # Login page (glassmorphism)
│       │   ├── Dashboard/      # Bento-Grid + 8 widgets
│       │   ├── Layout/         # Sidebar + AppLayout
│       │   ├── Reports/        # Analytics + export
│       │   ├── Transactions/   # CRUD list + form + card
│       │   └── UI/             # GlassCard, AnimatedNumber, SoundToggle
│       ├── hooks/              # useTransactions, useSounds
│       ├── store/              # Zustand stores (auth, transactions, currency)
│       └── utils/              # currency.ts, aiPrediction.ts, exportReports.ts
│
├── server/                     # Express + TypeScript backend
│   └── src/
│       ├── routes/             # auth, transactions, dashboard, categories, reports
│       ├── middleware/         # JWT auth middleware
│       └── db.ts               # SQLite schema + seed data
│
├── IMPACT_MAP.json             # MAVIM module manifest
└── README.md
```

---

## 🗄️ Database Schema

```sql
users        — id, email, name, password_hash, created_at
categories   — id, name, icon, color, type (income|expense)
transactions — id, user_id, category_id, amount, currency, description, date
budgets      — id, user_id, category_id, amount, month, year
```

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/login` | Login, returns JWT |
| `POST` | `/api/auth/register` | Register new user |
| `GET` | `/api/auth/me` | Get current user |
| `GET` | `/api/transactions` | List with pagination + filters |
| `POST` | `/api/transactions` | Create transaction |
| `PUT` | `/api/transactions/:id` | Update transaction |
| `DELETE` | `/api/transactions/:id` | Delete transaction |
| `GET` | `/api/dashboard/summary` | Stats summary |
| `GET` | `/api/dashboard/monthly-trend` | 6-month trend data |
| `GET` | `/api/dashboard/category-breakdown` | Spending by category |
| `GET` | `/api/reports/transactions` | Filtered transactions |
| `GET` | `/api/reports/category-analysis` | Category analytics |
| `GET` | `/api/reports/monthly` | Monthly aggregates |

---

## 🎯 Roadmap

- [ ] **Dark/Light theme toggle**
- [ ] **Multi-user support** (shared household budgets)
- [ ] **Bank import** (CSV/OFX from real banks)
- [ ] **Recurring transactions** (subscriptions, salary)
- [ ] **Mobile app** (React Native with shared logic)
- [ ] **Real exchange rates** (Fixer.io / Open Exchange Rates)
- [ ] **Playwright E2E test suite** (MAVIM SOP_08 — 18 gates)
- [ ] **Docker Compose** deployment

---

## 🤝 Contributing

Contributions are welcome! This project follows the **MAVIM v3.0** methodology.

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit with conventional format: `feat(scope): description`
4. Open a Pull Request

See [CONTRIBUTING.md](./CONTRIBUTING.md) for detailed guidelines.

---

## 📜 Methodology

This project was built using **[MAVIM — Multi-Agent Vibe Coding Methodology v3.0](https://github.com/MerariJafet/MAVIM)**, a 12-SOP engineering framework for AI-assisted production software development.

SOPs applied: `SOP_01 INTENTION` · `SOP_02 ARCHITECTURE` · `SOP_03 SYNTHESIS` · `SOP_05 RESILIENCE` · `SOP_11 HEALTH_CHECK`

---

## 📄 License

MIT © [MerariJafet](https://github.com/MerariJafet)

---

<div align="center">

**If this project helped you, please consider giving it a ⭐ — it helps others discover it!**

Built with ❤️ and [MAVIM v3.0](https://github.com/MerariJafet/MAVIM)

</div>
