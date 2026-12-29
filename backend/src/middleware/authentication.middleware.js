const extractBearerToken = (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.split(' ')[1];
};

const extractUserIdFromToken = (token) => {
  if (!token) return null;
  const match = token.match(/mock-(?:jwt-)?token-(?:for-)?(.+)-(\d+)$/);
  return match ? match[1] : null;
};

module.exports = {
  extractBearerToken,
  extractUserIdFromToken
};
