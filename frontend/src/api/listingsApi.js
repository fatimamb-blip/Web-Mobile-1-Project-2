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
export function getCategories() {
  return api.get('/categories');
}

export function getListingById(listingId) {
  if (!listingId) {
    throw new Error('Listing ID is required');
  }

  return api.get(`/listings/${listingId}`);
}

export function createListing(listingData, userId) {
  if (!userId) {
    throw new Error('User ID is required');
  }

  return api.post('/listings', listingData, userId);
}

export function updateListing(listingId, listingData, userId) {
  if (!listingId || !userId) {
    throw new Error('Listing ID and user ID are required');
  }

  return api.patch(`/listings/${listingId}`, listingData, userId);
}
export function getAvailability(listingId) {
  if (!listingId) {
    throw new Error('Listing ID is required');
  }

  return api.get(`/listings/${listingId}/availability`);
}

export function createAvailability(listingId, availabilityData, userId) {
  if (!listingId || !userId) {
    throw new Error('Listing ID and user ID are required');
  }

  return api.post(
    `/listings/${listingId}/availability`,
    availabilityData,
    userId
  );
}

export function updateAvailability(availabilityId, availabilityData, userId) {
  if (!availabilityId || !userId) {
    throw new Error('Availability ID and user ID are required');
  }

  return api.patch(
    `/availability/${availabilityId}`,
    availabilityData,
    userId
  );
}

export function deleteAvailability(availabilityId, userId) {
  if (!availabilityId || !userId) {
    throw new Error('Availability ID and user ID are required');
  }

  return api.delete(`/availability/${availabilityId}`, userId);
}