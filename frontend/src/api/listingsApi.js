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
export function updateListingStatus(listingId, status, userId) {
  if (!listingId || !userId) {
    throw new Error('Listing ID and user ID are required');
  }

  if (!['active', 'inactive'].includes(status)) {
    throw new Error('Invalid listing status');
  }

  return api.patch(
    `/listings/${listingId}`,
    { status },
    userId
  );
}

export function archiveListing(listingId, userId) {
  if (!listingId || !userId) {
    throw new Error('Listing ID and user ID are required');
  }

  return api.delete(`/listings/${listingId}`, userId);
}