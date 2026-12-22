// Calls to /api/auth. Each function returns the "data" part of the response.
import client from './client';

export async function signup({ name, email, password }) {
  const response = await client.post('/auth/signup', { name, email, password });
  return response.data.data; // { user, token }
}

export async function login({ email, password }) {
  const response = await client.post('/auth/login', { email, password });
  return response.data.data; // { user, token }
}

export async function logout() {
  await client.post('/auth/logout');
}

export async function getMe() {
  const response = await client.get('/auth/me');
  return response.data.data.user;
}
