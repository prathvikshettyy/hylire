export const formatBytes = (bytes) => {
  if (!bytes || bytes === 0) return '0 KB';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

export const formatTimeAgo = (isoString) => {
  if (!isoString) return 'Just Now';
  const now = new Date();
  const past = new Date(isoString);
  if (Number.isNaN(past.getTime())) return 'Just Now';
  const diffSec = Math.floor((now - past) / 1000);
  if (diffSec < 60) return 'Just Now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return diffHours === 1 ? '1 hour ago' : `${diffHours} hours ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return past.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
};

export const formatINR = (amount) => {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString('en-IN')}`;
};

export const formatLakhs = (amount, decimals = 2) => {
  const num = Number(amount) || 0;
  return `₹${(num / 100000).toFixed(decimals)}L`;
};

export const formatCompactCurrency = (amount) => {
  const num = Number(amount) || 0;
  if (Math.abs(num) >= 10000000) {
    return `₹${(num / 10000000).toFixed(2)} Cr`;
  }
  return `₹${(num / 100000).toFixed(2)} L`;
};

export const getInitials = (name, fallback = 'U') => {
  if (!name) return fallback;
  return String(name)
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
};
