import { apiFetch } from './client';

export async function getWeekAnalytics(shortCode) {
  return apiFetch(`/api/analytics/${shortCode}/week`);
}

export async function getMonthAnalytics(shortCode, month, year) {
  return apiFetch(`/api/analytics/${shortCode}/month?month=${month}&year=${year}`);
}

export async function getYearAnalytics(shortCode, year) {
  return apiFetch(`/api/analytics/${shortCode}/year?year=${year}`);
}

export async function getStatsAnalytics(shortCode) {
  return apiFetch(`/api/analytics/${shortCode}/stats`);
}

export async function getSummaryAnalytics(shortCode) {
  return apiFetch(`/api/analytics/${shortCode}/summary`);
}
