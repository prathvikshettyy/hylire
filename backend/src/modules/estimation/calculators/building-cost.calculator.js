const RATE_CARDS = {
  economy: 1600,
  standard: 2100,
  premium: 2850,
  luxury: 3800
};

function calculateBuildingCost({
  builtUpArea,
  qualityTier = 'standard',
  floorsCount = 1
}) {
  const area = parseFloat(builtUpArea);
  const floors = parseInt(floorsCount || 1, 10);
  const totalBuiltUp = area * floors;

  const baseRate = RATE_CARDS[qualityTier] || 2100;
  const totalEstimatedBudget = totalBuiltUp * baseRate;

  const phases = [
    { phase: '1. Site Clearance & Earthwork', percent: 4, cost: totalEstimatedBudget * 0.04 },
    { phase: '2. Substructure & Foundation (RCC)', percent: 14, cost: totalEstimatedBudget * 0.14 },
    { phase: '3. Superstructure Columns & Slabs', percent: 22, cost: totalEstimatedBudget * 0.22 },
    { phase: '4. Brickwork & Masonry Partitions', percent: 13, cost: totalEstimatedBudget * 0.13 },
    { phase: '5. Doors, Windows & Glazing', percent: 7, cost: totalEstimatedBudget * 0.07 },
    { phase: '6. Internal/External Plaster & Putty', percent: 8, cost: totalEstimatedBudget * 0.08 },
    { phase: '7. Vitrified Flooring & Wall Tiles', percent: 9, cost: totalEstimatedBudget * 0.09 },
    { phase: '8. Plumbing, Sanitation & Electrical MEP', percent: 11, cost: totalEstimatedBudget * 0.11 },
    { phase: '9. Exterior Facade & Interior Painting', percent: 7, cost: totalEstimatedBudget * 0.07 },
    { phase: '10. Final Handover, Fixtures & Misc', percent: 5, cost: totalEstimatedBudget * 0.05 }
  ];

  return {
    builtUpAreaPerFloor: area,
    floorsCount: floors,
    totalBuiltUpArea: totalBuiltUp,
    qualityTier,
    ratePerSqFt: baseRate,
    totalEstimatedBudget,
    phases
  };
}

module.exports = {
  RATE_CARDS,
  calculateBuildingCost
};
