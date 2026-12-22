// Keeps the JWT in localStorage so the user stays logged in after a page refresh.
const TOKEN_KEY = 'notes_app_token';

const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export default tokenStorage;
