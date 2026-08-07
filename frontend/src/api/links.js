import { apiFetch, apiFetchBlob } from './client';

export async function getLinks() {
  return apiFetch('/api/links/');
}

export async function createLink(url, expirationDate = null) {
  const body = { link: url };
  if (expirationDate) body.expiration_date = expirationDate;
  return apiFetch('/api/links/create', {
    method: 'POST',
    body,
  });
}

export async function createCustomLink(originalLink, customCode, expirationDate = null) {
  const body = { original_link: originalLink, custom_code: customCode };
  if (expirationDate) body.expiration_date = expirationDate;
  return apiFetch('/api/links/custom', {
    method: 'POST',
    body,
  });
}

export async function updateLink(shortCode, data) {
  return apiFetch(`/api/links/${shortCode}`, {
    method: 'PATCH',
    body: data,
  });
}

export async function deleteLink(shortCode) {
  return apiFetch(`/api/links/${shortCode}`, { method: 'DELETE' });
}

export async function getQRCode(shortCode) {
  return apiFetchBlob(`/api/links/${shortCode}/qr`);
}
