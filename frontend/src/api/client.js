// Shared Axios instance for all API calls.
// - Adds "Authorization: Bearer <token>" to every request when logged in.
// - On a 401 for an authenticated request (expired/invalid token) it logs the user out.
import axios from 'axios';
import { API_URL } from '../config';
import tokenStorage from './tokenStorage';

const client = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// AuthProvider registers what "log out" means (clear user state).
let unauthorizedHandler = () => {};

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

client.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    // A 401 on login (wrong password) must not log out, so only react when a token was sent.
    const sentToken = Boolean(error.config?.headers?.Authorization);
    if (error.response?.status === 401 && sentToken) {
      tokenStorage.clear();
      unauthorizedHandler();
    }
    return Promise.reject(error);
  },
);

export default client;
