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

export async function setPassword(password) {
  return apiFetch('/api/user/set-password', {
    method: 'POST',
    body: { password },
  });
}

export async function changePassword(oldPassword, newPassword) {
  return apiFetch('/api/user/change-password', {
    method: 'POST',
    body: { old_password: oldPassword, new_password: newPassword },
  });
}

export async function forgotPassword(email) {
  return apiFetch('/api/user/forgot-password', {
    method: 'POST',
    body: { email },
  });
}

export async function resetPassword(email, otp, newPassword) {
  return apiFetch('/api/user/reset-password', {
    method: 'POST',
    body: { email, otp, new_password: newPassword },
  });
}

export function logout() {
  clearToken();
}

export async function sendOtp(email) {
  return apiFetch('/api/user/send-otp', {
    method: 'POST',
    body: { email },
  });
}

export async function verifyOtp(email, otp, password = null) {
  const body = { email, otp };
  if (password) body.password = password;
  return apiFetch('/api/user/verify-otp', {
    method: 'POST',
    body,
  });
}
