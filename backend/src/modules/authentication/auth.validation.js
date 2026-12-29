const validateRegisterBody = ({ email, password, fullName, role }) => {
  if (!email || !password || !fullName || !role) {
    return 'All fields (email, password, fullName, role) are required';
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
