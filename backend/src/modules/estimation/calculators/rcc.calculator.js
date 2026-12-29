function calculateSteelBBS({
  barDiameterMm = 12,
  totalLengthMeters,
  numberOfBars = 1,
  ratePerKg = 65
}) {
  const d = parseFloat(barDiameterMm);
  const len = parseFloat(totalLengthMeters);
  const count = parseInt(numberOfBars || 1, 10);

  const unitWeightKgPerM = (d * d) / 162.2;
  const totalWeightKg = parseFloat((unitWeightKgPerM * len * count).toFixed(2));
  const totalWeightTons = parseFloat((totalWeightKg / 1000).toFixed(3));

  const bindingWireKg = Math.max(1, Math.ceil(totalWeightTons * 10));

  const steelCost = parseFloat((totalWeightKg * parseFloat(ratePerKg || 65)).toFixed(2));
  const bindingWireCost = bindingWireKg * 90;
  const totalCost = steelCost + bindingWireCost;

  return {
    barDiameterMm: d,
    totalLengthMeters: len,
    numberOfBars: count,
    unitWeightKgPerM: parseFloat(unitWeightKgPerM.toFixed(3)),
    totalWeightKg,
    totalWeightTons,
    bindingWireKg,
    steelCost,
    bindingWireCost,
    totalCost
  };
}

module.exports = {
  calculateSteelBBS
};
