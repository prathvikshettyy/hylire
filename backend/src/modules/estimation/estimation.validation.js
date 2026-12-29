const validateBricks = ({ length, height, thickness }) => {
  if (!length || !height || !thickness) {
    return 'Wall length, height, and thickness are required';
  }
  return null;
};

const resolveConcreteVolume = ({ concreteVolume, length, width, depth }) => {
  let volume = parseFloat(concreteVolume);
  if (!volume && length && width && depth) {
    volume = parseFloat(length) * parseFloat(width) * (parseFloat(depth) / 12);
  }
  if (!volume) {
    return { error: 'Concrete volume or Length, Width, Depth are required', volume: null };
  }
  return { error: null, volume };
};

const validatePlaster = ({ areaSqFt }) => {
  if (!areaSqFt) {
    return 'Plaster area in sq ft is required';
  }
  return null;
};

const validateSteel = ({ totalLengthMeters }) => {
  if (!totalLengthMeters) {
    return 'Total length in meters is required';
  }
  return null;
};

const validateTiling = ({ floorAreaSqFt }) => {
  if (!floorAreaSqFt) {
    return 'Floor area in sq ft is required';
  }
  return null;
};

const validateCost = ({ builtUpArea }) => {
  if (!builtUpArea) {
    return 'Built-up area is required';
  }
  return null;
};

module.exports = {
  validateBricks,
  resolveConcreteVolume,
  validatePlaster,
  validateSteel,
  validateTiling,
  validateCost
};
