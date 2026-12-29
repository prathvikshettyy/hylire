const estimationRepository = require('./estimation.repository');
const { calculateBrickEstimation } = require('./calculators/brick.calculator');
const { calculateConcreteMaterials } = require('./calculators/concrete.calculator');
const { calculatePlastering } = require('./calculators/plastering.calculator');
const { calculateSteelBBS } = require('./calculators/rcc.calculator');
const { calculateTiling } = require('./calculators/tiling.calculator');
const { calculateBuildingCost } = require('./calculators/building-cost.calculator');
const { runPythonPredictor, computeJsFallback } = require('./calculators/ai.calculator');

const estimationService = {
  async estimateBricks(body) {
    const responseData = calculateBrickEstimation(body);
    const { length, thickness, height, projectId, siteId } = body;

    if (projectId) {
      const l = parseFloat(length);
      const t = parseFloat(thickness);
      const h = parseFloat(height);
      await estimationRepository.brickEstimations.create({
        projectId,
        siteId: siteId || null,
        length: l,
        width: t,
        height: h,
        thickness: t,
        bricksNeeded: responseData.bricksNeeded,
        cementBags: responseData.cementBags,
        sandCuFt: responseData.sandCuFt,
        totalCost: responseData.totalEstimatedCost
      });
    }

    return responseData;
  },

  async estimateMaterials(body, volume) {
    const responseData = calculateConcreteMaterials({ ...body, volume });
    const { projectId, siteId } = body;

    if (projectId) {
      for (const mat of responseData.materials) {
        await estimationRepository.materials.create({
          projectId,
          siteId: siteId || null,
          name: mat.name,
          quantity: mat.quantity,
          unit: mat.unit,
          unitCost: mat.unitCost,
          totalCost: mat.totalCost
        });
      }
    }

    return responseData;
  },

  estimatePlaster(body) {
    return calculatePlastering(body);
  },

  estimateSteel(body) {
    return calculateSteelBBS(body);
  },

  estimateTiling(body) {
    return calculateTiling(body);
  },

  async estimateCost(body) {
    const responseData = calculateBuildingCost(body);
    const { projectId, siteId } = body;

    if (projectId) {
      await estimationRepository.costEstimations.create({
        projectId,
        siteId: siteId || null,
        materialCost: responseData.totalEstimatedBudget * 0.6,
        laborCost: responseData.totalEstimatedBudget * 0.25,
        transportCost: responseData.totalEstimatedBudget * 0.08,
        miscCost: responseData.totalEstimatedBudget * 0.07,
        totalEstimatedCost: responseData.totalEstimatedBudget
      });
    }

    return responseData;
  },

  async estimateAi(body) {
    const {
      floorArea = 2000,
      numFloors = 2,
      quality = 'Standard',
      regionMultiplier = 1.0,
      concreteGrade = 'M20',
      wallThickness = 9,
      slabThickness = 5.0,
      steelPercent = 1.6,
      plasterThickness = 12,
      plasterSides = 2,
      tileSize = '2x2',
      wallAreaRatio = 0.7,
      doorWindowPct = 0.12,
      brickWastage = 5.0,
      projectId,
      siteId
    } = body;

    const inputData = {
      floor_area_sqft: parseFloat(floorArea) || 2000,
      num_floors: parseInt(numFloors, 10) || 2,
      quality: quality || 'Standard',
      region_multiplier: parseFloat(regionMultiplier) || 1.0,
      concrete_grade: concreteGrade || 'M20',
      wall_thickness_in: parseFloat(wallThickness) || 9,
      slab_thickness_in: parseFloat(slabThickness) || 5.0,
      steel_pct: (parseFloat(steelPercent) || 1.6) / 100,
      plaster_thickness_mm: parseFloat(plasterThickness) || 12,
      plaster_sides: parseFloat(plasterSides) || 2.0,
      tile_size: tileSize || '2x2',
      wall_area_ratio: parseFloat(wallAreaRatio) || 0.7,
      door_window_pct: parseFloat(doorWindowPct) || 0.12,
      brick_wastage_pct: parseFloat(brickWastage) || 5.0
    };

    let result;
    try {
      result = await runPythonPredictor(inputData);
    } catch (pyErr) {
      console.warn('[AI Estimator] Python process unavailable, using high-speed JS engine:', pyErr.message);
      result = computeJsFallback(inputData);
    }

    if (projectId && result && result.primary_cost) {
      await estimationRepository.aiEstimations.create({
        projectId,
        siteId: siteId || null,
        primary_cost: result.primary_cost,
        models: result.models,
        materials: result.materials,
        timeline_phases: result.timeline_phases,
        input_summary: {
          built_up_area_sqft: floorArea * numFloors,
          num_floors: numFloors,
          quality,
          concrete_grade: concreteGrade,
          steel_percent: steelPercent,
          region_multiplier: regionMultiplier
        }
      });

      await estimationRepository.costEstimations.create({
        projectId,
        siteId: siteId || null,
        materialCost: Math.round(result.primary_cost * 0.6),
        laborCost: Math.round(result.primary_cost * 0.25),
        transportCost: Math.round(result.primary_cost * 0.08),
        miscCost: Math.round(result.primary_cost * 0.07),
        totalEstimatedCost: Math.round(result.primary_cost),
        qualityTier: quality,
        totalBuiltUpArea: floorArea * numFloors,
        models: result.models,
        isAiEstimate: true
      });
    }

    return result;
  },

  async getProjectEstimations(projectId, siteId) {
    let bricks = await estimationRepository.brickEstimations.listByProject(projectId);
    let materials = await estimationRepository.materials.listByProject(projectId);
    let costs = await estimationRepository.costEstimations.listByProject(projectId);
    let aiEstimations = await estimationRepository.aiEstimations.listByProject(projectId);

    if (siteId) {
      bricks = (bricks || []).filter((b) => String(b.site_id || b.siteId) === String(siteId));
      materials = (materials || []).filter((m) => String(m.site_id || m.siteId) === String(siteId));
      costs = (costs || []).filter((c) => String(c.site_id || c.siteId) === String(siteId));
      aiEstimations = (aiEstimations || []).filter((a) => String(a.site_id || a.siteId) === String(siteId));
    }

    return { bricks, materials, costs, aiEstimations };
  },

  async deleteEstimation(type, id) {
    let success = false;
    if (type === 'brick' || type === 'bricks') {
      success = await estimationRepository.brickEstimations.delete(id);
    } else if (type === 'material' || type === 'materials') {
      success = await estimationRepository.materials.delete(id);
    } else if (type === 'cost' || type === 'costs') {
      success = await estimationRepository.costEstimations.delete(id);
    } else if (type === 'ai' || type === 'aiEstimations') {
      success = await estimationRepository.aiEstimations.delete(id);
      await estimationRepository.costEstimations.delete(id);
    }
    return success;
  }
};

module.exports = estimationService;
