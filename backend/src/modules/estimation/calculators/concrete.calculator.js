const MIX_RATIOS = {
  'M7.5': { c: 1, s: 4, a: 8, total: 13 },
  M10: { c: 1, s: 3, a: 6, total: 10 },
  M15: { c: 1, s: 2, a: 4, total: 7 },
  M20: { c: 1, s: 1.5, a: 3, total: 5.5 },
  M25: { c: 1, s: 1, a: 2, total: 4 },
  M30: { c: 1, s: 0.75, a: 1.5, total: 3.25 }
};

function calculateConcreteMaterials({
  volume,
  structureType = 'slab',
  grade = 'M20',
  steelPercent,
  cementBagPrice = 380,
  sandCftPrice = 45,
  aggregateCftPrice = 55,
  steelKgPrice = 65
}) {
  const dryVolume = volume * 1.54;
  const selectedMix = MIX_RATIOS[grade] || MIX_RATIOS.M20;

  const cementCuFt = dryVolume * (selectedMix.c / selectedMix.total);
  const sandCuFt = dryVolume * (selectedMix.s / selectedMix.total);
  const aggregateCuFt = dryVolume * (selectedMix.a / selectedMix.total);

  const cementBags = Math.ceil(cementCuFt / 1.25);

  let defaultSteelPct = 1.2;
  if (structureType === 'slab') defaultSteelPct = 0.9;
  else if (structureType === 'beam') defaultSteelPct = 1.8;
  else if (structureType === 'column') defaultSteelPct = 2.5;
  else if (structureType === 'footing') defaultSteelPct = 0.8;

  const effectiveSteelPct =
    steelPercent !== undefined && steelPercent !== '' ? parseFloat(steelPercent) : defaultSteelPct;
  const steelRatio = effectiveSteelPct / 100;

  const steelWeightKg = Math.ceil(volume * 0.0283168 * 7850 * steelRatio);
  const waterLiters = cementBags * 28;

  const cBagPrice = parseFloat(cementBagPrice || 380);
  const sPrice = parseFloat(sandCftPrice || 45);
  const aPrice = parseFloat(aggregateCftPrice || 55);
  const stPrice = parseFloat(steelKgPrice || 65);

  const materials = [
    {
      name: `Cement (Grade ${grade} OPC/PPC 50kg)`,
      quantity: cementBags,
      unit: 'bags',
      unitCost: cBagPrice,
      totalCost: parseFloat((cementBags * cBagPrice).toFixed(2))
    },
    {
      name: 'River Sand / M-Sand',
      quantity: Math.ceil(sandCuFt),
      unit: 'cu ft',
      unitCost: sPrice,
      totalCost: parseFloat((Math.ceil(sandCuFt) * sPrice).toFixed(2))
    },
    {
      name: 'Coarse Aggregate (20mm Crushed Metal)',
      quantity: Math.ceil(aggregateCuFt),
      unit: 'cu ft',
      unitCost: aPrice,
      totalCost: parseFloat((Math.ceil(aggregateCuFt) * aPrice).toFixed(2))
    },
    {
      name: `TMT Steel Rebar Fe500D (${effectiveSteelPct}%)`,
      quantity: steelWeightKg,
      unit: 'kg',
      unitCost: stPrice,
      totalCost: parseFloat((steelWeightKg * stPrice).toFixed(2))
    }
  ];

  const totalMaterialsCost = materials.reduce((acc, curr) => acc + curr.totalCost, 0);

  return {
    structureType,
    grade,
    concreteVolumeCuFt: parseFloat(volume.toFixed(2)),
    concreteVolumeM3: parseFloat((volume * 0.0283168).toFixed(2)),
    dryVolumeCuFt: parseFloat(dryVolume.toFixed(2)),
    cementBags,
    sandCuFt: Math.ceil(sandCuFt),
    aggregateCuFt: Math.ceil(aggregateCuFt),
    steelKg: steelWeightKg,
    effectiveSteelPct,
    waterLiters,
    materials,
    totalMaterialsCost: parseFloat(totalMaterialsCost.toFixed(2))
  };
}

module.exports = {
  MIX_RATIOS,
  calculateConcreteMaterials
};
