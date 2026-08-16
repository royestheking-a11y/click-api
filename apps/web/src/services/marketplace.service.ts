/**
 * Client-side Marketplace Service Stub
 */

import apiClient from './api';

export const marketplaceService = {
  getListings: async (params?: Record<string, unknown>) => {
    const res = await apiClient.get('/marketplace', { params });
    return res.data;
  },
  getListing: async (id: string) => {
    const res = await apiClient.get(`/marketplace/${id}`);
    return res.data;
  },
  installApi: async (listingId: string) => {
    const res = await apiClient.post(`/marketplace/${listingId}/install`);
    return res.data;
  },
};
