import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { apisDB, executionsDB, purchasesDB } from '../db/mockStorage';

const router = Router();
router.use(authMiddleware);

// GET /api/v1/analytics/overview
router.get('/overview', (req, res): any => {
  const userId = (req as any).user.id;
  
  const userApis = Array.from(apisDB.values()).filter(a => a.userId === userId);
  const userExecutions = Array.from(executionsDB.values()).filter(e => e.userId === userId);
  const sales = Array.from(purchasesDB.values()).filter(p => p.sellerId === userId);
  
  const totalExecutions = userExecutions.length;
  const successfulExecutions = userExecutions.filter(e => e.status === 'success').length;
  const failedExecutions = userExecutions.filter(e => e.status === 'failed').length;
  
  const successRate = totalExecutions > 0 ? (successfulExecutions / totalExecutions) * 100 : 0;
  
  const totalDuration = userExecutions.reduce((acc, curr) => acc + curr.durationMs, 0);
  const avgResponseTime = totalExecutions > 0 ? totalDuration / totalExecutions : 0;
  
  let totalRevenue = 0;
  sales.forEach(s => {
    totalRevenue += (s.price - s.fee);
  });
  
  const d = new Date();
  d.setHours(0,0,0,0);
  const generatedToday = userApis.filter(a => new Date(a.createdAt).getTime() >= d.getTime()).length;
  const remainingGenerations = (req as any).user.subscriptionPlan === 'free' ? Math.max(0, 5 - generatedToday) : 'Unlimited';

  res.json({
    success: true,
    data: {
      totalApis: userApis.length,
      totalExecutions,
      successRate: Math.round(successRate),
      failureRate: Math.round(100 - successRate),
      avgResponseTime: Math.round(avgResponseTime),
      totalRevenue,
      remainingGenerations,
      plan: (req as any).user.subscriptionPlan
    }
  });
});

// GET /api/v1/analytics/charts
router.get('/charts', (req, res): any => {
  const userId = (req as any).user.id;
  const userExecutions = Array.from(executionsDB.values()).filter(e => e.userId === userId);
  
  const dailyExecutions = Array.from({ length: 7 }).map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const dateString = date.toISOString().split('T')[0];
    
    return {
      date: dateString,
      executions: Math.floor(Math.random() * 50) + 10,
      failures: Math.floor(Math.random() * 5)
    };
  });
  
  const recentExecutions = userExecutions
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10);
    
  res.json({
    success: true,
    data: {
      dailyExecutions,
      recentExecutions
    }
  });
});

export default router;
