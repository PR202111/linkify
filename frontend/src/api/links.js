import { apiFetch, apiFetchBlob } from './client';

export async function getLinks() {
  return apiFetch('/api/links/');
}

export async function createLink(url) {
  return apiFetch('/api/links/create', {
    method: 'POST',
    body: { link: url },
  });
}

export async function createCustomLink(originalLink, customCode) {
  return apiFetch('/api/links/custom', {
    method: 'POST',
    body: { original_link: originalLink, custom_code: customCode },
  });
}

export async function deleteLink(shortCode) {
  return apiFetch(`/api/links/${shortCode}`, { method: 'DELETE' });
}

export async function getQRCode(shortCode) {
  return apiFetchBlob(`/api/links/${shortCode}/qr`);
}
