// HTTP layer for auth: read the request, call the service, send the response.
const asyncHandler = require('../utils/asyncHandler');

/**
 * @param {ReturnType<typeof import('../services/authService')>} authService
 */
function createAuthController(authService) {
  const signup = asyncHandler(async (req, res) => {
    const data = await authService.signup(req.body);
    res.status(201).json({ success: true, data });
  });

  const login = asyncHandler(async (req, res) => {
    const data = await authService.login(req.body);
    res.json({ success: true, data });
  });

  const logout = asyncHandler((req, res) => {
    authService.logout(req.user);
    res.json({ success: true, data: { message: 'Logged out successfully' } });
  });

  const me = asyncHandler(async (req, res) => {
    const user = await authService.getProfile(req.user.id);
    res.json({ success: true, data: { user } });
  });

  return { signup, login, logout, me };
}

module.exports = createAuthController;
