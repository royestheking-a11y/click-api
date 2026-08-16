/**
 * Client-side Billing Service Stub
 */

import apiClient from './api';

export const billingService = {
  getPlans: async () => {
    const res = await apiClient.get('/billing/plans');
    return res.data;
  },
  getSubscription: async () => {
    const res = await apiClient.get('/billing/subscription');
    return res.data;
  },
  createCheckout: async (priceId: string) => {
    const res = await apiClient.post('/billing/checkout', { priceId });
    return res.data;
  },
  createPortal: async () => {
    const res = await apiClient.post('/billing/portal');
    return res.data;
  },
  getInvoices: async () => {
    const res = await apiClient.get('/billing/invoices');
    return res.data;
  },
};
