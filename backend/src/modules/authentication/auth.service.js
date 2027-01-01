const crypto = require('crypto');
const authRepository = require('./auth.repository');

const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
};

const verifyPassword = (plain, stored) => {
  if (!stored || typeof plain !== 'string') return false;
  if (stored.startsWith('scrypt$')) {
    const [, salt, hexHash] = stored.split('$');
    if (!salt || !hexHash) return false;
    const derived = crypto.scryptSync(plain, salt, 64);
    const expected = Buffer.from(hexHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }
  return stored === plain;
};

const omitPassword = (user) => {
  const { password: _, password_hash: __, ...safeUser } = user;
  return safeUser;
};

const authService = {
  async registerUser(creatorId, { email, password, fullName, role }) {
    const creator = await authRepository.findById(creatorId);
    const creatorRole = String(creator?.role || '').toLowerCase();
    if (!creator || (creatorRole !== 'builder' && creatorRole !== 'admin')) {
      return {
        status: 403,
        body: { error: 'Access denied. Account creation is restricted to Builders only.' }
      };
    }

    const cleanEmail = String(email || '').trim();
    const existingUser = await authRepository.findByEmail(cleanEmail);
    if (existingUser) {
      return { status: 400, body: { error: 'User with this email already exists' } };
    }

    const newUser = await authRepository.create({
      email: cleanEmail,
      password: hashPassword(password),
      fullName: String(fullName || '').trim(),
      role: String(role || 'worker').toLowerCase()
    });

    return {
      status: 201,
      body: {
        message: 'User account created successfully',
        user: omitPassword(newUser)
      }
    };
  },

  async loginUser({ email, password }) {
    const user = await authRepository.findByEmail(email);
    if (!user || !verifyPassword(password, user.password)) {
      return { status: 401, body: { error: 'Invalid email or password' } };
    }

    const token = `mock-jwt-token-for-${user.id}-${Date.now()}`;
    return {
      status: 200,
      body: {
        message: 'Login successful',
        token,
        user: omitPassword(user)
      }
    };
  },

  async forgotPassword(email) {
    const user = await authRepository.findByEmail(email);
    if (!user) {
      return {
        status: 200,
        body: {
          message: 'If an account exists with that email, a password reset link has been dispatched.'
        }
      };
    }

    return {
      status: 200,
      body: {
        message: `Password reset instruction link sent to ${email}`,
        resetToken: `reset-${user.id}-${Date.now()}`
      }
    };
  },

  async getProfile(userId) {
    const user = await authRepository.findById(userId);
    if (!user) {
      return { status: 404, body: { error: 'User not found' } };
    }
    return { status: 200, body: omitPassword(user) };
  },

  async listUsers() {
    const usersList = await authRepository.listAll();
    return usersList.map(omitPassword);
  }
};

module.exports = authService;
