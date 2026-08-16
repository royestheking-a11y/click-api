# ClickAPI — Build Tasks

## Phase 1: Monorepo Root
- [x] package.json (root)
- [x] tsconfig.base.json
- [x] .env.example
- [x] .gitignore
- [x] README.md

## Phase 2: Shared Packages
- [x] packages/types/index.ts
- [x] packages/types/package.json
- [x] packages/config/package.json

## Phase 3: Backend Server
- [x] server/package.json
- [x] server/tsconfig.json
- [x] server/src/index.ts
- [x] server/src/config/env.ts
- [x] server/src/config/database.ts
- [x] server/src/middleware/auth.middleware.ts
- [x] server/src/middleware/error.middleware.ts
- [x] server/src/middleware/cors.middleware.ts
- [x] server/src/middleware/logger.middleware.ts
- [x] server/src/middleware/rateLimit.middleware.ts
- [x] server/src/routes/index.ts
- [x] server/src/routes/auth.routes.ts
- [x] server/src/routes/api.routes.ts
- [x] server/src/routes/marketplace.routes.ts
- [x] server/src/routes/billing.routes.ts
- [x] server/src/routes/recording.routes.ts
- [x] server/src/services/auth.service.ts
- [x] server/src/services/ai.service.ts
- [x] server/src/services/billing.service.ts
- [x] server/src/services/marketplace.service.ts

## Phase 4: Chrome Extension
- [x] apps/extension/manifest.json
- [x] apps/extension/package.json
- [x] apps/extension/tsconfig.json
- [x] apps/extension/src/background/index.ts
- [x] apps/extension/src/content/index.ts
- [x] apps/extension/src/popup/index.html
- [x] apps/extension/src/popup/App.ts

## Phase 5: Next.js Web App
- [x] apps/web/package.json
- [x] apps/web/next.config.ts
- [x] apps/web/tailwind.config.ts
- [x] apps/web/tsconfig.json
- [x] apps/web/postcss.config.js
- [x] apps/web/src/app/globals.css
- [x] apps/web/src/app/layout.tsx
- [x] apps/web/src/app/page.tsx
- [x] Auth routes (login, signup)
- [x] Dashboard routes (overview, apis, marketplace, billing, settings)
- [x] Public routes (pricing, documentation)

## Phase 6: UI Components
- [x] Button
- [x] Card (+ CardHeader, CardTitle, CardDescription, CardContent, CardFooter)
- [x] Input / Textarea / Select
- [x] Table
- [x] Modal
- [x] Dropdown
- [x] Badge
- [x] Toast + ToastContainer
- [x] Navbar
- [x] Sidebar
- [x] EmptyState / LoadingState / Skeleton
- [x] Pagination
- [x] SearchBar
- [x] Tabs + TabPanel
- [x] Breadcrumb
- [x] Avatar + AvatarGroup
- [x] Tooltip
- [x] ConfirmDialog
- [x] Barrel index.ts export

## Phase 7: Layouts
- [x] MarketingLayout
- [x] AuthLayout
- [x] DashboardLayout
- [x] SidebarLayout

## Phase 8: Hooks & Services
- [x] useToast
- [x] useModal
- [x] useAuth (stub)
- [x] useLocalStorage
- [x] useDebounce
- [x] api.ts (Axios client)
- [x] auth.service.ts (client)
- [x] billing.service.ts (client)
- [x] marketplace.service.ts (client)

## ✅ Foundation Complete
