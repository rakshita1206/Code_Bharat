import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8001',
  timeout: 10000,
});

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail: unknown = error.response?.data?.detail;
    if (typeof detail === 'string') return detail;
    if (error.response) return `API request failed (${error.response.status}).`;
    return 'The backend could not be reached. Check that it is running.';
  }
  return 'An unexpected error occurred.';
}

export default api;
