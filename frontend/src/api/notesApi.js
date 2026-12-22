// Calls to /api/notes. Each function returns the useful part of the response.
import client from './client';

export async function listNotes() {
  const response = await client.get('/notes');
  return response.data.data.notes;
}

export async function getNote(id) {
  const response = await client.get(`/notes/${id}`);
  return response.data.data.note;
}

export async function createNote({ title, content }) {
  const response = await client.post('/notes', { title, content });
  return response.data.data.note;
}

export async function updateNote(id, { title, content }) {
  const response = await client.put(`/notes/${id}`, { title, content });
  return response.data.data.note;
}

export async function deleteNote(id) {
  await client.delete(`/notes/${id}`);
}
