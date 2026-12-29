// The only file that talks to the backend. Components never call fetch directly.
const BASE_URL = '/api/resources';

async function request(path = '', options = {}) {
  let response;
  try {
    response = await fetch(BASE_URL + path, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error; // we cancelled it ourselves
    throw new Error('Cannot reach the server. Check your connection and try again.');
  }

  // fetch only rejects on network failure, so 4xx and 5xx are handled here.
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.message || 'The server is not responding. Please try again.');
    error.fields = data?.fields;
    throw error;
  }
  return data;
}

export function fetchResources(filters, signal) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value);
  }
  return request(`?${params}`, { signal });
}

export const fetchStats = () => request('/stats');

export const createResource = (resource) =>
  request('', { method: 'POST', body: JSON.stringify(resource) });

export const fetchDueReviews = () => request('/reviews');

export const updateStatus = (id, status) =>
  request(`/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });

export const updateTakeaway = (id, takeaway) =>
  request(`/${id}/takeaway`, { method: 'PATCH', body: JSON.stringify({ takeaway }) });

export const submitReview = (id, remembered) =>
  request(`/${id}/reviews`, { method: 'POST', body: JSON.stringify({ remembered }) });
