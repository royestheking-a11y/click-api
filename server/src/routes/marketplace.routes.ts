import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { marketplaceDB, apisDB, purchasesDB } from '../db/mockStorage';
import { MarketplaceListing } from '@clickapi/types';
import { authMiddleware as requireAuth } from '../middleware/auth.middleware';
import { emitNotification, logActivity } from '../services/emit.service';

const router = Router();

// GET /api/v1/marketplace - List all public APIs
router.get('/', requireAuth, (req, res): any => {
  const listings = Array.from(marketplaceDB.values());
  
  // Sanitize the API data for public viewing
  const sanitizedListings = listings.map(listing => {
    const api = { ...listing.api };
    api.apiToken = 'HIDDEN';
    api.endpoints = api.endpoints.map(ep => ({ ...ep, path: '/v1/marketplace/proxy' }));
    return { ...listing, api };
  });

  res.json({
    success: true,
    data: { listings: sanitizedListings }
  });
});

// GET /api/v1/marketplace/:id - Get specific listing
router.get('/:id', requireAuth, (req, res): any => {
  const id = req.params.id as string;
  const listing = marketplaceDB.get(id);
  if (!listing) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Listing not found' } });
  
  // Check if buyer has already purchased
  const userId = (req as any).user.id;
  const purchases = Array.from(purchasesDB.values());
  const hasPurchased = purchases.some(p => p.userId === userId && p.apiId === listing.apiId);
  
  const api = { ...listing.api };
  api.apiToken = 'HIDDEN';
  api.endpoints = api.endpoints.map(ep => ({ ...ep, path: '/v1/marketplace/proxy' }));

  res.json({
    success: true,
    data: { listing: { ...listing, api }, hasPurchased }
  });
});

// POST /api/v1/marketplace/publish - Publish an API
router.post('/publish', requireAuth, (req, res): any => {
  const { apiId, category, price, currency } = req.body;
  const userId = (req as any).user.id;
  
  const api = apisDB.get(apiId);
  if (!api || api.userId !== userId) {
    return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Cannot publish this API' } });
  }

  const existingListing = Array.from(marketplaceDB.values()).find(l => l.apiId === apiId);
  if (existingListing) {
    return res.status(400).json({ success: false, error: { code: 'ALREADY_PUBLISHED', message: 'API is already published' } });
  }

  // Update API visibility
  api.visibility = 'public';
  apisDB.set(api.id, api);

  const listing: MarketplaceListing = {
    id: uuidv4(),
    apiId,
    api,
    authorId: userId,
    author: {
      id: userId,
      fullName: (req as any).user.fullName || 'User',
      avatarUrl: (req as any).user.avatarUrl
    },
    category,
    price: Number(price) || 0,
    currency: currency || 'USD',
    rating: 0,
    reviewCount: 0,
    installCount: 0,
    featured: false,
    publishedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  marketplaceDB.set(listing.id, listing);

  logActivity(userId, 'marketplace_published', `Published "${api.name}" to marketplace`, 'MarketplaceListing', listing.id);
  emitNotification(userId, 'API Published!', `"${api.name}" is now live on the Marketplace.`, 'success', 'marketplace', `/dashboard/marketplace/${listing.id}`);

  res.json({ success: true, data: { listing } });
});

// POST /api/v1/marketplace/:id/buy - Mock bKash purchase
router.post('/:id/buy', requireAuth, (req, res): any => {
  const id = req.params.id as string;
  const listing = marketplaceDB.get(id);
  if (!listing) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Listing not found' } });
  
  const userId = (req as any).user.id;
  
  // Prevent buying own API
  if (listing.authorId === userId) {
    return res.status(400).json({ success: false, error: { code: 'BAD_REQUEST', message: 'Cannot buy your own API' } });
  }

  const purchases = Array.from(purchasesDB.values());
  const hasPurchased = purchases.some(p => p.userId === userId && p.apiId === listing.apiId);
  if (hasPurchased) {
    return res.status(400).json({ success: false, error: { code: 'ALREADY_PURCHASED', message: 'Already purchased this API' } });
  }

  // Calculate 10% marketplace fee
  const fee = Math.floor(listing.price * 0.10);
  
  const purchase = {
    id: uuidv4(),
    userId,
    apiId: listing.apiId,
    sellerId: listing.authorId,
    price: listing.price,
    fee,
    purchasedAt: new Date().toISOString()
  };
  
  purchasesDB.set(purchase.id, purchase);
  
  // Update install count
  listing.installCount += 1;
  marketplaceDB.set(listing.id, listing);

  logActivity(userId, 'marketplace_purchased', `Purchased API "${listing.api.name}"`, 'MarketplaceListing', listing.id);
  emitNotification(userId, 'Purchase Complete!', `You now have access to "${listing.api.name}".`, 'success', 'marketplace', `/dashboard/purchased-apis`);
  // Notify the seller too
  emitNotification(listing.authorId, 'Marketplace Sale!', `Your API "${listing.api.name}" was purchased.`, 'success', 'marketplace', `/dashboard/sales`);

  res.json({ success: true, data: { purchase } });
});

// GET /api/v1/marketplace/purchases - Get buyer library
router.get('/me/purchases', requireAuth, (req, res): any => {
  const userId = (req as any).user.id;
  const purchases = Array.from(purchasesDB.values()).filter(p => p.userId === userId);
  
  const purchasedApis = purchases.map(p => {
    const api = apisDB.get(p.apiId);
    if (!api) return null;
    
    // Send sanitized API
    const sanitized = { ...api };
    sanitized.apiToken = 'HIDDEN';
    sanitized.endpoints = sanitized.endpoints.map(ep => ({ ...ep, path: '/v1/marketplace/proxy' }));
    return sanitized;
  }).filter(Boolean);

  res.json({ success: true, data: { apis: purchasedApis } });
});

// GET /api/v1/marketplace/sales - Get seller dashboard
router.get('/me/sales', requireAuth, (req, res): any => {
  const userId = (req as any).user.id;
  const sales = Array.from(purchasesDB.values()).filter(p => p.sellerId === userId);
  
  let totalRevenue = 0;
  let totalFees = 0;
  
  sales.forEach(s => {
    totalRevenue += (s.price - s.fee);
    totalFees += s.fee;
  });

  const listings = Array.from(marketplaceDB.values()).filter(l => l.authorId === userId);

  res.json({ 
    success: true, 
    data: { 
      totalSales: sales.length,
      totalRevenue,
      totalFees,
      listings
    } 
  });
});

export default router;
