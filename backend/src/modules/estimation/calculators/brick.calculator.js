function calculateBrickEstimation({
  length,
  height,
  thickness,
  masonryType = 'clay',
  doorDeductionArea = 0,
  windowDeductionArea = 0,
  mortarThickness = 0.5,
  mortarRatio = '1:6',
  wastage = 10,
  brickUnitPrice = 8.5,
  cementBagPrice = 380,
  sandCftPrice = 45
}) {
  const l = parseFloat(length);
  const h = parseFloat(height);
  const t = parseFloat(thickness);
  const waste = parseFloat(wastage || 0);

  const grossArea = l * h;
  const deductions = parseFloat(doorDeductionArea || 0) + parseFloat(windowDeductionArea || 0);
  const netArea = Math.max(1, grossArea - deductions);

  const thicknessFt = t / 12;
  const wallVolume = netArea * thicknessFt;

  let bL = 9;
  let bW = 4.5;
  let bH = 3;
  if (masonryType === 'flyash') {
    bL = 9;
    bW = 4;
    bH = 3;
  } else if (masonryType === 'aac') {
    bL = 23.6;
    bW = 8;
    bH = 8;
  } else if (masonryType === 'solidblock') {
    bL = 16;
    bW = 8;
    bH = 8;
  }

  const singleBrickVolInches = bL * bW * bH;
  const singleBrickVolFt = singleBrickVolInches / 1728;

  const mJoint = parseFloat(mortarThickness || 0.5);
  const singleBrickVolWithMortarInches = (bL + mJoint) * (bW + mJoint) * (bH + mJoint);
  const singleBrickVolWithMortarFt = singleBrickVolWithMortarInches / 1728;

  const baseBricksNeeded = Math.ceil(wallVolume / singleBrickVolWithMortarFt);
  const wastageBricks = Math.ceil(baseBricksNeeded * (waste / 100));
  const totalBricksNeeded = baseBricksNeeded + wastageBricks;

  const totalBricksCleanVolumeFt = baseBricksNeeded * singleBrickVolFt;
  const wetMortarVolumeFt = Math.max(0, wallVolume - totalBricksCleanVolumeFt);
  const dryMortarVolumeFt = wetMortarVolumeFt * 1.33;

  const ratioParts = mortarRatio === '1:4' ? 5 : mortarRatio === '1:5' ? 6 : 7;
  const sandPart = ratioParts - 1;

  const cementCuFt = dryMortarVolumeFt * (1 / ratioParts);
  const sandCuFt = dryMortarVolumeFt * (sandPart / ratioParts);
  const cementBags = Math.ceil(cementCuFt / 1.25);
  const sandTons = parseFloat(((sandCuFt * 45) / 1000).toFixed(2));

  const unitP = parseFloat(brickUnitPrice || 8.5);
  const cPrice = parseFloat(cementBagPrice || 380);
  const sPrice = parseFloat(sandCftPrice || 45);

  const brickCost = totalBricksNeeded * unitP;
  const cementCost = cementBags * cPrice;
  const sandCost = Math.ceil(sandCuFt) * sPrice;
  const totalEstimatedCost = brickCost + cementCost + sandCost;

  const calculationSteps = [
    `Gross wall area: ${grossArea.toFixed(1)} sq ft - Deductions: ${deductions.toFixed(1)} sq ft -> Net: ${netArea.toFixed(1)} sq ft`,
    `Net wall volume: ${wallVolume.toFixed(2)} cu ft (L: ${l} ft, H: ${h} ft, T: ${t} in)`,
    `Selected unit size (${masonryType.toUpperCase()}): ${bL}" × ${bW}" × ${bH}" with ${mJoint}" mortar joint`,
    `Base masonry count: ${baseBricksNeeded} units + Wastage (+${waste}%): ${wastageBricks} -> Total: ${totalBricksNeeded} units`,
    `Mortar required (${mortarRatio} mix): ${cementBags} Cement bags (50kg) + ${Math.ceil(sandCuFt)} cu ft Sand (${sandTons} Ton)`
  ];

  return {
    masonryType,
    netAreaSqFt: parseFloat(netArea.toFixed(2)),
    wallVolumeCuFt: parseFloat(wallVolume.toFixed(2)),
    bricksNeeded: totalBricksNeeded,
    baseBricks: baseBricksNeeded,
    wastageBricks,
    wetMortarVolumeCuFt: parseFloat(wetMortarVolumeFt.toFixed(2)),
    dryMortarVolumeCuFt: parseFloat(dryMortarVolumeFt.toFixed(2)),
    cementBags,
    sandCuFt: Math.ceil(sandCuFt),
    sandTons,
    brickCost: parseFloat(brickCost.toFixed(2)),
    cementCost: parseFloat(cementCost.toFixed(2)),
    sandCost: parseFloat(sandCost.toFixed(2)),
    totalEstimatedCost: parseFloat(totalEstimatedCost.toFixed(2)),
    calculationSteps
  };
}

module.exports = {
  calculateBrickEstimation
};
