import { apiFetch, setToken, clearToken, API_URL } from './client';

export async function signup(email, password) {
  return apiFetch('/api/user/create', {
    method: 'POST',
    body: { email, password },
  });
}

export async function login(email, password) {
  const form = new URLSearchParams();
  form.append('username', email);
  form.append('password', password);

  const response = await fetch(`${API_URL}/api/user/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.detail || 'Login failed');
  }

  setToken(data.access_token);
  return data;
}

export async function getMe() {
  return apiFetch('/api/user/me');
}

export async function upgradeToPremium() {
  return apiFetch('/api/user/upgrade', { method: 'POST' });
}

export async function googleLogin(idToken) {
  const data = await apiFetch('/api/user/google', {
    method: 'POST',
    body: { id_token: idToken },
  });
  setToken(data.access_token);
  return data;
}

export function logout() {
  clearToken();
}
