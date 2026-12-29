function calculateTiling({
  floorAreaSqFt,
  tileLengthFt = 2,
  tileWidthFt = 2,
  wastagePercent = 8,
  tileBoxPrice = 850,
  tilesPerBox = 4,
  laborRateSqFt = 24
}) {
  const area = parseFloat(floorAreaSqFt);
  const tArea = parseFloat(tileLengthFt) * parseFloat(tileWidthFt);
  const baseTiles = Math.ceil(area / tArea);
  const wasteTiles = Math.ceil(baseTiles * (parseFloat(wastagePercent || 8) / 100));
  const totalTiles = baseTiles + wasteTiles;

  const boxCount = Math.ceil(totalTiles / parseInt(tilesPerBox || 4, 10));
  const tileCost = boxCount * parseFloat(tileBoxPrice || 850);

  const adhesiveBags = Math.ceil(area / 40);
  const adhesiveCost = adhesiveBags * 350;

  const groutKg = Math.ceil(area / 60);
  const groutCost = groutKg * 80;

  const laborCost = Math.ceil(area * parseFloat(laborRateSqFt || 24));
  const totalCost = tileCost + adhesiveCost + groutCost + laborCost;

  return {
    floorAreaSqFt: area,
    tileSize: `${tileLengthFt} × ${tileWidthFt} ft`,
    totalTiles,
    boxesRequired: boxCount,
    adhesiveBags,
    groutKg,
    tileCost,
    adhesiveCost,
    groutCost,
    laborCost,
    totalCost
  };
}

module.exports = {
  calculateTiling
};
