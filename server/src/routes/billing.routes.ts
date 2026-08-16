import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { apisDB, executionsDB, invoicesDB, purchasesDB, marketplaceDB } from '../db/mockStorage';
import { Invoice } from '@clickapi/types';
import { authMiddleware as requireAuth } from '../middleware/auth.middleware';
import { UserModel } from '../models/user.model';
import { emitNotification, logActivity } from '../services/emit.service';

const router = Router();

// Helper to get start of day
const getStartOfDay = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

// GET /api/v1/billing/usage
router.get('/usage', requireAuth, (req, res): any => {
  const user = (req as any).user;
  const userId = user.id;

  const allApis = Array.from(apisDB.values()).filter(a => a.userId === userId);
  
  // Count APIs generated today
  const startOfDay = getStartOfDay().getTime();
  const generatedToday = allApis.filter(a => new Date(a.createdAt).getTime() >= startOfDay).length;

  // Monthly executions (simplified to all-time for mock)
  const executions = Array.from(executionsDB.values()).filter(e => e.userId === userId).length;

  const limitGenerations = user.subscriptionPlan === 'free' ? 5 : -1; // -1 means unlimited
  const limitExecutions = user.subscriptionPlan === 'free' ? 100 : 10000;

  res.json({
    success: true,
    data: {
      plan: user.subscriptionPlan,
      usage: {
        generatedToday,
        limitGenerations,
        executions,
        limitExecutions
      }
    }
  });
});

// POST /api/v1/billing/upgrade
router.post('/upgrade', requireAuth, async (req, res): Promise<any> => {
  const user = (req as any).user;
  
  if (user.subscriptionPlan === 'pro') {
    return res.status(400).json({ success: false, error: { code: 'ALREADY_PRO', message: 'You are already on the Pro plan' } });
  }

  // Update user model
  await UserModel.updateSubscriptionPlan(user.id, 'pro');

  // Create an invoice
  const invoice: Invoice = {
    id: `INV-${Date.now()}`,
    userId: user.id,
    subscriptionId: `SUB-${uuidv4()}`,
    amount: 1999, // $19.99
    currency: 'USD',
    status: 'paid',
    paidAt: new Date().toISOString(),
    createdAt: new Date().toISOString()
  };
  
  invoicesDB.set(invoice.id, invoice);

  logActivity(user.id, 'subscription_upgraded', 'Upgraded to Pro Plan', 'Subscription', invoice.subscriptionId);
  emitNotification(user.id, 'Welcome to Pro! 🎉', 'Your plan has been upgraded. Enjoy unlimited API generation.', 'success', 'billing', '/dashboard/billing');

  res.json({ success: true, data: { message: 'Successfully upgraded to Pro plan', invoice } });
});

// GET /api/v1/billing/invoices
router.get('/invoices', requireAuth, (req, res): any => {
  const userId = (req as any).user.id;
  
  const userInvoices = Array.from(invoicesDB.values())
    .filter(inv => inv.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json({ success: true, data: { invoices: userInvoices } });
});

export default router;
