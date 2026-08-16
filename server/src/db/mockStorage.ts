import { Recording, WorkflowAnalysis, Api, ApiExecutionLog, MarketplaceListing, Invoice, Notification, ActivityLog } from '@clickapi/types';

// In-memory mock DB for recordings, analysis, APIs, and executions
export const recordingsDB = new Map<string, Recording>();
export const analysisDB = new Map<string, WorkflowAnalysis>();
export const apisDB = new Map<string, Api>();
export const executionsDB = new Map<string, ApiExecutionLog>();
export const marketplaceDB = new Map<string, MarketplaceListing>();
export const purchasesDB = new Map<string, { id: string; userId: string; apiId: string; price: number; fee: number; sellerId: string; purchasedAt: string }>();
export const invoicesDB = new Map<string, Invoice>();
export const notificationsDB = new Map<string, Notification>();
export const activityDB = new Map<string, ActivityLog>();
