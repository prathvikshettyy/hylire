const ALLOWED_ROLES = ['admin', 'builder', 'engineer', 'contractor', 'worker', 'client'];

const validateRegisterBody = ({ email, password, fullName, role }) => {
  if (!email || !password || !fullName || !role) {
    return 'All fields (email, password, fullName, role) are required';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
    return 'Please enter a valid email address';
  }
  if (!ALLOWED_ROLES.includes(String(role).trim().toLowerCase())) {
    return `Invalid role. Allowed roles: ${ALLOWED_ROLES.join(', ')}`;
  }
  return null;
};

const validateLoginBody = ({ email, password }) => {
  if (!email || !password) {
    return 'Email and password are required';
  }
  return null;
};

const validateForgotPasswordBody = ({ email }) => {
  if (!email) {
    return 'Email is required';
  }
  return null;
};

module.exports = {
  validateRegisterBody,
  validateLoginBody,
  validateForgotPasswordBody
};
