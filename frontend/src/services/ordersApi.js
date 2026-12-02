import { apiClient, ensureCsrfToken } from '../lib/api';

export async function createPurchaseOrder({
  listingId,
  quantity = 1,
  fulfilmentPreference = 'pickup',
  customerNote = '',
}) {
  await ensureCsrfToken();
  const response = await apiClient.post('/orders/', {
    listing_id: listingId,
    quantity,
    fulfilment_preference: fulfilmentPreference,
    customer_note: customerNote,
  });
  return response.data;
}

export async function createRentalBooking({
  listingId,
  startDate,
  endDate,
  customerNote = '',
}) {
  await ensureCsrfToken();
  const response = await apiClient.post('/rentals/', {
    listing_id: listingId,
    start_date: startDate,
    end_date: endDate,
    customer_note: customerNote,
  });
  return response.data;
}

export async function createServiceBooking({
  listingId,
  serviceDate,
  serviceTimeWindow = '',
  workDescription,
}) {
  await ensureCsrfToken();
  const response = await apiClient.post('/service-bookings/', {
    listing_id: listingId,
    service_date: serviceDate,
    service_time_window: serviceTimeWindow,
    work_description: workDescription,
  });
  return response.data;
}

export async function fetchListingAvailability(listingId) {
  const response = await apiClient.get(`/listings/${listingId}/availability/`);
  return response.data;
}

export async function fetchCustomerOrders({
  transactionType = 'all',
  status = 'all',
  page = 1,
} = {}) {
  const params = { page };
  if (transactionType && transactionType !== 'all') {
    params.transaction_type = transactionType;
  }
  if (status && status !== 'all') {
    params.status = status;
  }
  const response = await apiClient.get('/orders/', { params });
  return response.data;
}

export async function fetchCustomerOrderDetail(id) {
  const response = await apiClient.get(`/orders/${id}/`);
  return response.data;
}

export async function cancelCustomerOrder(id, customerNote = '') {
  await ensureCsrfToken();
  const response = await apiClient.post(`/orders/${id}/cancel/`, {
    customer_note: customerNote,
  });
  return response.data;
}

export async function acceptServiceReschedule(id) {
  await ensureCsrfToken();
  const response = await apiClient.post(`/orders/${id}/accept-reschedule/`);
  return response.data;
}

export async function fetchNotifications() {
  const response = await apiClient.get('/notifications/');
  return response.data;
}

export async function markNotificationRead(id) {
  await ensureCsrfToken();
  const response = await apiClient.post(`/notifications/${id}/read/`);
  return response.data;
}

export async function markAllNotificationsRead() {
  await ensureCsrfToken();
  const response = await apiClient.post('/notifications/read-all/');
  return response.data;
}
