// ============================================================
// ClickAPI — Global TypeScript Type Definitions
// ============================================================

// ─── User & Auth ─────────────────────────────────────────────

export type UserRole = 'user' | 'admin' | 'superadmin';
export type PlanTier = 'free' | 'starter' | 'pro' | 'enterprise';

export interface User {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  role: UserRole;
  subscriptionPlan: PlanTier;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

// ─── API (Recorded Workflow → API) ───────────────────────────

export type ApiStatus = 'draft' | 'active' | 'paused' | 'archived';
export type ApiVisibility = 'private' | 'public';
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ApiParameter {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  required: boolean;
  description?: string;
  defaultValue?: unknown;
  example?: unknown;
}

export interface ApiEndpoint {
  id: string;
  apiId: string;
  method: HttpMethod;
  path: string;
  summary: string;
  description?: string;
  parameters: ApiParameter[];
  requestBody?: Record<string, unknown>;
  responseSchema?: Record<string, unknown>;
  createdAt: string;
}

export interface Api {
  id: string;
  userId: string;
  name: string;
  slug: string;
  description?: string;
  status: ApiStatus;
  visibility: ApiVisibility;
  version: string;
  tags: string[];
  endpoints: ApiEndpoint[];
  apiToken: string;
  executionCount: number;
  lastExecutedAt?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Recording ───────────────────────────────────────────────

export type RecordingStatus = 'uploading' | 'processing' | 'ready' | 'failed';

export interface RecordedAction {
  type: 'click' | 'type' | 'navigate' | 'scroll' | 'wait' | 'screenshot';
  selector?: string;
  value?: string;
  url?: string;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

export interface Recording {
  id: string;
  userId: string;
  name: string;
  status: RecordingStatus;
  duration?: number;
  actions: RecordedAction[];
  rawStorageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export type AnalysisConfidence = 'high' | 'medium' | 'low';

export interface ClarificationQuestion {
  id: string;
  question: string;
  type: 'multiple-choice' | 'text' | 'boolean';
  options?: string[];
  answer?: string | boolean;
}

export interface WorkflowAnalysis {
  id: string;
  recordingId: string;
  summary: string;
  suggestedApiName: string;
  suggestedDescription: string;
  suggestedMethod: HttpMethod;
  suggestedParameters: ApiParameter[];
  confidence: AnalysisConfidence;
  questions: ClarificationQuestion[];
  isApproved: boolean;
  createdAt: string;
}

// ─── Marketplace ─────────────────────────────────────────────

export type MarketplaceCategory =
  | 'productivity'
  | 'e-commerce'
  | 'social-media'
  | 'data-extraction'
  | 'automation'
  | 'developer-tools'
  | 'finance'
  | 'other';

export interface MarketplaceListing {
  id: string;
  apiId: string;
  api: Api;
  authorId: string;
  author: Pick<User, 'id' | 'fullName' | 'avatarUrl'>;
  category: MarketplaceCategory;
  price: number; // in cents, 0 = free
  currency: string;
  rating: number;
  reviewCount: number;
  installCount: number;
  featured: boolean;
  publishedAt: string;
  updatedAt: string;
}

export interface MarketplaceReview {
  id: string;
  listingId: string;
  userId: string;
  user: Pick<User, 'id' | 'fullName' | 'avatarUrl'>;
  rating: number;
  comment?: string;
  createdAt: string;
}

// ─── Billing ─────────────────────────────────────────────────

export type SubscriptionStatus =
  | 'active'
  | 'inactive'
  | 'trialing'
  | 'past_due'
  | 'canceled'
  | 'unpaid';

export interface Plan {
  id: string;
  name: string;
  tier: PlanTier;
  price: number; // in cents
  currency: string;
  interval: 'month' | 'year';
  stripePriceId: string;
  features: PlanFeature[];
  limits: PlanLimits;
}

export interface PlanFeature {
  name: string;
  included: boolean;
  description?: string;
}

export interface PlanLimits {
  apis: number; // -1 for unlimited
  executions: number; // per month, -1 unlimited
  recordings: number;
  teamMembers: number;
  storageGb: number;
}

export interface Subscription {
  id: string;
  userId: string;
  planId: string;
  plan: Plan;
  status: SubscriptionStatus;
  stripeSubscriptionId: string;
  stripeCustomerId: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Invoice {
  id: string;
  userId: string;
  subscriptionId: string;
  amount: number;
  currency: string;
  status: 'draft' | 'open' | 'paid' | 'void' | 'uncollectible';
  invoiceUrl?: string;
  paidAt?: string;
  createdAt: string;
}

// ─── API Execution ──────────────────────────────────────────────

export type ExecutionStatus = 'running' | 'success' | 'failed' | 'cancelled';

export interface ApiExecutionLog {
  id: string;
  apiId: string;
  userId: string;
  status: ExecutionStatus;
  requestBody: Record<string, unknown>;
  responseCode?: number;
  responseBody?: Record<string, unknown> | undefined;
  errorMessage?: string | undefined;
  durationMs: number;
  createdAt: string;
}

export interface ApiMetrics {
  totalExecutions: number;
  successfulRuns: number;
  failedRuns: number;
  averageExecutionTimeMs: number;
  lastExecutionAt?: string | undefined;
}

// ─── API Responses ────────────────────────────────────────────

export interface ApiSuccessResponse<T = unknown> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
}

export type ApiResponse<T = unknown> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// ─── Extension ───────────────────────────────────────────────

export type ExtensionMessageType =
  | 'START_RECORDING'
  | 'STOP_RECORDING'
  | 'PAUSE_RECORDING'
  | 'RESUME_RECORDING'
  | 'ACTION_CAPTURED'
  | 'RECORDING_COMPLETE'
  | 'AUTH_TOKEN';

export interface ExtensionMessage<T = unknown> {
  type: ExtensionMessageType;
  payload?: T;
  timestamp: number;
}

// ─── Common Utilities ─────────────────────────────────────────

export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type DeepPartial<T> = { [P in keyof T]?: DeepPartial<T[P]> };
export type ID = string;
export type Timestamp = string; // ISO 8601

// ─── Monitoring & Audit ──────────────────────────────────────

export type NotificationType = 'success' | 'info' | 'warning' | 'error';
export type NotificationCategory = 'system' | 'api' | 'execution' | 'marketplace' | 'billing';

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  category: NotificationCategory;
  read: boolean;
  link?: string;
  createdAt: string;
}

export type ActivityAction = 
  | 'login' 
  | 'logout' 
  | 'api_generated' 
  | 'api_executed' 
  | 'marketplace_published'
  | 'marketplace_purchased'
  | 'subscription_upgraded'
  | 'profile_updated';

export interface ActivityLog {
  id: string;
  userId: string;
  action: ActivityAction;
  resourceType?: string; // e.g., 'API', 'Subscription', 'User'
  resourceId?: string;
  details?: string;
  status: 'success' | 'failed';
  ipAddress?: string;
  createdAt: string;
}
