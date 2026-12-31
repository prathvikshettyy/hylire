const authService = require('./auth.service');
const {
  validateRegisterBody,
  validateLoginBody,
  validateForgotPasswordBody
} = require('./auth.validation');
const {
  extractBearerToken,
  extractUserIdFromToken
} = require('../../middleware/authentication.middleware');

const authController = {
  async register(req, res) {
    const token = extractBearerToken(req);
    if (!token) {
      return res
        .status(401)
        .json({ error: 'Authentication required. Only Builders can create accounts.' });
    }

    const creatorId = extractUserIdFromToken(token);
    if (!creatorId) {
      return res.status(401).json({ error: 'Invalid or expired authorization token.' });
    }

    try {
      const validationError = validateRegisterBody(req.body);
      const creatorCheck = await authService.getProfile(creatorId);
      const creatorRole = String(creatorCheck.body?.role || '').toLowerCase();
      if (
        creatorCheck.status === 404 ||
        (creatorRole !== 'builder' && creatorRole !== 'admin')
      ) {
        return res
          .status(403)
          .json({ error: 'Access denied. Account creation is restricted to Builders only.' });
      }

      if (validationError) {
        return res.status(400).json({ error: validationError });
      }

      const result = await authService.registerUser(creatorId, req.body);
      return res.status(result.status).json(result.body);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  },

  async login(req, res) {
    const validationError = validateLoginBody(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    try {
      const result = await authService.loginUser(req.body);
      return res.status(result.status).json(result.body);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  },

  async forgotPassword(req, res) {
    const validationError = validateForgotPasswordBody(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    try {
      const result = await authService.forgotPassword(req.body.email);
      return res.status(result.status).json(result.body);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  },

  async profile(req, res) {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({ error: 'Unauthorized, token required' });
    }

    const userId = extractUserIdFromToken(token);
    if (!userId) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    try {
      const result = await authService.getProfile(userId);
      return res.status(result.status).json(result.body);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  },

  async list(req, res) {
    try {
      const responseList = await authService.listUsers();
      return res.json(responseList);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
};

module.exports = authController;
