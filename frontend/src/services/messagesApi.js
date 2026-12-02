import { apiClient, ensureCsrfToken } from '../lib/api';

export async function fetchConversations({ search = '', archived = false } = {}) {
  const params = {};
  if (search.trim()) params.search = search.trim();
  if (archived) params.archived = 'true';
  const response = await apiClient.get('/messages/conversations/', { params });
  return response.data;
}

export async function startOrGetConversation({
  listingId = null,
  transactionId = null,
  initialMessage = '',
}) {
  await ensureCsrfToken();
  const payload = {};
  if (listingId) payload.listing_id = Number(listingId);
  if (transactionId) payload.transaction_id = Number(transactionId);
  if (initialMessage.trim()) payload.initial_message = initialMessage.trim();

  const response = await apiClient.post('/messages/conversations/', payload);
  return response.data;
}

export async function fetchConversationDetail(id) {
  const response = await apiClient.get(`/messages/conversations/${id}/`);
  return response.data;
}

export async function fetchConversationMessages(id, page = 1) {
  const response = await apiClient.get(
    `/messages/conversations/${id}/messages/`,
    { params: { page } }
  );
  return response.data;
}

export async function sendRestMessage(id, content) {
  await ensureCsrfToken();
  const response = await apiClient.post(
    `/messages/conversations/${id}/messages/`,
    { content }
  );
  return response.data;
}

export async function markConversationRead(id) {
  await ensureCsrfToken();
  const response = await apiClient.post(`/messages/conversations/${id}/read/`);
  return response.data;
}

export async function archiveConversation(id, archived = true) {
  await ensureCsrfToken();
  const response = await apiClient.post(
    `/messages/conversations/${id}/archive/`,
    { archived }
  );
  return response.data;
}

export async function blockConversationUser(id) {
  await ensureCsrfToken();
  const response = await apiClient.post(`/messages/conversations/${id}/block/`);
  return response.data;
}

export async function unblockConversationUser(id) {
  await ensureCsrfToken();
  const response = await apiClient.post(`/messages/conversations/${id}/unblock/`);
  return response.data;
}

export async function reportConversation(id, { reason, details = '' }) {
  await ensureCsrfToken();
  const response = await apiClient.post(
    `/messages/conversations/${id}/report/`,
    { reason, details }
  );
  return response.data;
}

export async function fetchUnreadMessageCount() {
  const response = await apiClient.get('/messages/unread-count/');
  return response.data;
}
