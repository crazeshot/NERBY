import { apiClient, ensureCsrfToken } from '../lib/api';

export async function fetchSellerProfile() {
  const response = await apiClient.get('/seller/profile/');
  return response.data;
}

export async function submitSellerOnboarding(payload) {
  await ensureCsrfToken();
  const isFormData = payload instanceof FormData;
  const response = await apiClient.post(
    '/seller/onboarding/',
    payload,
    isFormData ? { headers: { 'Content-Type': undefined } } : undefined
  );
  return response.data;
}

export async function updateSellerProfile(payload) {
  await ensureCsrfToken();
  const isFormData = payload instanceof FormData;
  const response = await apiClient.patch(
    '/seller/profile/',
    payload,
    isFormData ? { headers: { 'Content-Type': undefined } } : undefined
  );
  return response.data;
}

export async function fetchSellerDashboard() {
  const response = await apiClient.get('/seller/dashboard/');
  return response.data;
}

export async function fetchSellerListings({ status = 'all', listingType = 'all', page = 1 } = {}) {
  const params = { page };
  if (status && status !== 'all') params.status = status;
  if (listingType && listingType !== 'all') params.listing_type = listingType;
  const response = await apiClient.get('/seller/listings/', { params });
  return response.data;
}

export async function fetchSellerListingDetail(id) {
  const response = await apiClient.get(`/seller/listings/${id}/`);
  return response.data;
}

export async function createSellerListing(payload) {
  await ensureCsrfToken();
  const isFormData = payload instanceof FormData;
  const response = await apiClient.post(
    '/seller/listings/',
    payload,
    isFormData ? { headers: { 'Content-Type': undefined } } : undefined
  );
  return response.data;
}

export async function updateSellerListing(id, payload) {
  await ensureCsrfToken();
  const isFormData = payload instanceof FormData;
  const response = await apiClient.patch(
    `/seller/listings/${id}/`,
    payload,
    isFormData ? { headers: { 'Content-Type': undefined } } : undefined
  );
  return response.data;
}

export async function deleteSellerListing(id) {
  await ensureCsrfToken();
  await apiClient.delete(`/seller/listings/${id}/`);
}

export async function pauseSellerListing(id) {
  await ensureCsrfToken();
  const response = await apiClient.post(`/seller/listings/${id}/pause/`);
  return response.data;
}

export async function resumeSellerListing(id) {
  await ensureCsrfToken();
  const response = await apiClient.post(`/seller/listings/${id}/resume/`);
  return response.data;
}

export async function archiveSellerListing(id) {
  await ensureCsrfToken();
  const response = await apiClient.post(`/seller/listings/${id}/archive/`);
  return response.data;
}

export async function deleteListingImage(listingId, imageId) {
  await ensureCsrfToken();
  await apiClient.delete(`/seller/listings/${listingId}/images/${imageId}/`);
}

export async function fetchSellerRentals(page = 1) {
  const response = await apiClient.get('/seller/rentals/', { params: { page } });
  return response.data;
}

export async function fetchSellerServices(page = 1) {
  const response = await apiClient.get('/seller/services/', { params: { page } });
  return response.data;
}

export async function fetchSellerRequests() {
  const response = await apiClient.get('/seller/requests/');
  return response.data;
}

export async function fetchSellerOrders({
  filter = 'all',
  transactionType = 'all',
  page = 1,
} = {}) {
  const params = { page };
  if (filter && filter !== 'all') params.filter = filter;
  if (transactionType && transactionType !== 'all') {
    params.transaction_type = transactionType;
  }
  const response = await apiClient.get('/seller/orders/', { params });
  return response.data;
}

export async function fetchSellerOrderDetail(id) {
  const response = await apiClient.get(`/seller/orders/${id}/`);
  return response.data;
}

export async function acceptSellerOrder(id, sellerNote = '') {
  await ensureCsrfToken();
  const response = await apiClient.post(`/seller/orders/${id}/accept/`, {
    seller_note: sellerNote,
  });
  return response.data;
}

export async function rejectSellerOrder(id, sellerNote = '') {
  await ensureCsrfToken();
  const response = await apiClient.post(`/seller/orders/${id}/reject/`, {
    seller_note: sellerNote,
  });
  return response.data;
}

export async function updateSellerOrderStatus(id, payload) {
  await ensureCsrfToken();
  const response = await apiClient.post(`/seller/orders/${id}/status/`, payload);
  return response.data;
}

export async function fetchSellerEarnings() {
  const response = await apiClient.get('/seller/earnings/');
  return response.data;
}
