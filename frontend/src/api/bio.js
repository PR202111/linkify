import { apiFetch } from './client';

export async function getBioPages() {
  return apiFetch('/bio-pages/');
}

export async function getBioPage(id) {
  return apiFetch(`/bio-pages/${id}`);
}

export async function createBioPage(data) {
  return apiFetch('/bio-pages/', {
    method: 'POST',
    body: data,
  });
}

export async function updateBioPage(id, data) {
  return apiFetch(`/bio-pages/${id}`, {
    method: 'PUT',
    body: data,
  });
}

export async function deleteBioPage(id) {
  return apiFetch(`/bio-pages/${id}`, { method: 'DELETE' });
}

export async function createBioLink(pageId, data) {
  return apiFetch(`/bio-pages/${pageId}/links`, {
    method: 'POST',
    body: data,
  });
}

export async function updateBioLink(linkId, data) {
  return apiFetch(`/bio-pages/links/${linkId}`, {
    method: 'PUT',
    body: data,
  });
}

export async function deleteBioLink(linkId) {
  return apiFetch(`/bio-pages/links/${linkId}`, { method: 'DELETE' });
}