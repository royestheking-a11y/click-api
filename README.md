# ClickAPI

> **Turn Browser Actions into Secure APIs.**

ClickAPI is an AI-powered browser automation platform that converts recorded browser workflows into secure, reusable APIs — no code required.

---

## Monorepo Structure

```
clickapi/
├── apps/
│   ├── web/                    # Next.js 14 App Router (TypeScript + Tailwind)
│   └── extension/              # Chrome Extension Manifest V3
├── packages/
│   ├── types/                  # Shared TypeScript type definitions
│   └── config/                 # Shared tooling config
├── server/                     # Express.js + Node.js backend
├── package.json                # npm workspaces root
└── .env.example                # Environment variable template
```

## Quick Start

### Prerequisites
- Node.js ≥ 18.0.0
- PostgreSQL ≥ 14
- npm ≥ 9.0.0

### Setup

```bash
# 1. Clone and install all dependencies
npm install

# 2. Copy environment file and fill in values
cp .env.example .env.local

# 3. Start the web app and server together
npm run dev

# Or start individually:
npm run dev:web      # Next.js on http://localhost:3000
npm run dev:server   # Express on http://localhost:4000
```

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 14, React 18, TypeScript, Tailwind CSS |
| **Backend** | Node.js, Express.js, TypeScript |
| **Database** | PostgreSQL (via `pg` pool) |
| **AI** | OpenAI GPT-4o / Anthropic Claude |
| **Automation** | Playwright |
| **Billing** | Stripe |
| **Extension** | Chrome Manifest V3 |
| **Storage** | AWS S3 |
| **Email** | Resend |

## Design System

| Token | Value |
|---|---|
| **Primary** | `#6C5CE7` |
| **Background** | `#0B1020` |
| **Secondary** | `#00D4FF` |
| **Success** | `#00C48C` |
| **Warning** | `#FFB020` |
| **Danger** | `#FF5C7A` |
| **Heading Font** | Space Grotesk |
| **Body Font** | Inter |
| **Code Font** | JetBrains Mono |

## Routes

| Path | Description |
|---|---|
| `/` | Marketing homepage |
| `/login` | Authentication — login |
| `/signup` | Authentication — signup |
| `/dashboard` | Dashboard overview |
| `/dashboard/apis` | API management |
| `/dashboard/marketplace` | API marketplace |
| `/dashboard/billing` | Billing & subscription |
| `/dashboard/settings` | Account settings |
| `/pricing` | Pricing page |
| `/documentation` | Documentation |

## UI Components

All components are in `apps/web/src/components/ui/` and exported from the barrel `index.ts`:

`Button` · `Card` · `Input` · `Textarea` · `Select` · `Table` · `Modal` · `Dropdown` · `Badge` · `Toast` · `Navbar` · `Sidebar` · `EmptyState` · `LoadingState` · `Skeleton` · `Pagination` · `SearchBar` · `Tabs` · `Breadcrumb` · `Avatar` · `AvatarGroup` · `Tooltip` · `ConfirmDialog`

## Hooks

`useAuth` · `useToast` · `useModal` · `useLocalStorage` · `useDebounce`

## Server API Endpoints

```
POST   /api/v1/auth/signup
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
POST   /api/v1/auth/refresh
GET    /api/v1/auth/me

GET    /api/v1/apis
POST   /api/v1/apis
GET    /api/v1/apis/:id
PATCH  /api/v1/apis/:id
DELETE /api/v1/apis/:id
POST   /api/v1/apis/:id/execute
POST   /api/v1/apis/:id/publish

GET    /api/v1/marketplace
GET    /api/v1/marketplace/:id
POST   /api/v1/marketplace/:id/install

GET    /api/v1/billing/plans
GET    /api/v1/billing/subscription
POST   /api/v1/billing/checkout
POST   /api/v1/billing/portal
GET    /api/v1/billing/invoices
POST   /api/v1/billing/webhook

GET    /api/v1/recordings
POST   /api/v1/recordings
GET    /api/v1/recordings/:id
DELETE /api/v1/recordings/:id
```

---

*Foundation initialized. Ready for feature implementation.*
