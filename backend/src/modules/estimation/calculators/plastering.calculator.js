function calculatePlastering({
  areaSqFt,
  thicknessMm = 12,
  mixRatio = '1:4',
  plasterSides = 2
}) {
  const area = parseFloat(areaSqFt);
  const sides = parseFloat(plasterSides) || 2;
  const effectiveArea = area * sides;
  const thicknessFt = parseFloat(thicknessMm) / 25.4 / 12;
  const wetVolumeFt = effectiveArea * thicknessFt;
  const dryVolumeFt = wetVolumeFt * 1.33;

  const parts = mixRatio === '1:3' ? 4 : mixRatio === '1:4' ? 5 : 7;
  const sandMultiplier = parts - 1;

  const cementCuFt = dryVolumeFt * (1 / parts);
  const sandCuFt = dryVolumeFt * (sandMultiplier / parts);
  const cementBags = Math.ceil(cementCuFt / 1.25);

  const cementCost = cementBags * 380;
  const sandCost = Math.ceil(sandCuFt) * 45;
  const laborCost = Math.ceil(effectiveArea * 18);
  const totalEstimatedCost = cementCost + sandCost + laborCost;

  return {
    areaSqFt: area,
    plasterSides: sides,
    effectiveAreaSqFt: effectiveArea,
    thicknessMm,
    mixRatio,
    wetVolumeCuFt: parseFloat(wetVolumeFt.toFixed(2)),
    dryVolumeCuFt: parseFloat(dryVolumeFt.toFixed(2)),
    cementBags,
    sandCuFt: Math.ceil(sandCuFt),
    cementCost,
    sandCost,
    laborCost,
    totalEstimatedCost
  };
}

module.exports = {
  calculatePlastering
};
