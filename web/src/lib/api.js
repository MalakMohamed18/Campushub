import { idToken } from '../firebase.js';

async function call(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = await idToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`/api${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Something went wrong');
    err.status = res.status;
    err.fields = data.errors;
    throw err;
  }
  return data;
}

export const api = {
  zones: () => call('/zones'),
  services: (params = {}) => call('/services?' + new URLSearchParams(params)),
  match: (answers) => call('/match', { method: 'POST', body: answers }),
  myRequests: () => call('/requests'),
  incoming: () => call('/incoming'),
  setRequestStatus: (id, status) => call(`/requests/${encodeURIComponent(id)}/status`, { method: 'POST', body: { status } }),
  createRequest: (body) => call('/requests', { method: 'POST', body }),
  createOffer: (body) => call('/offers', { method: 'POST', body }),
  contact: (body) => call('/contact', { method: 'POST', body }),
};
