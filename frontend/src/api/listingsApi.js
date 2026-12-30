import { api } from './client.js';

export function getProviderListings(
  providerId,
  status = 'active',
  page = 1,
  limit = 10
) {
  if (!providerId) {
    throw new Error('Provider ID is required');
  }

  const params = new URLSearchParams({
    providerId,
    status,
    page,
    limit,
  });

  return api.get(`/listings?${params.toString()}`, providerId);
}