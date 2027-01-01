import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  isUuid,
  mapAi,
  mapBrick,
  mapCost,
  mapMaterial,
  toUuidOrNull
} from '../lib/supabaseMappers';
import { calculateAiMultiModelEstimate } from '../utils/estimationFormulas';
import { apiRequest } from './api';
import { localEstimations } from '../utils/localStore';

export const getLocalEstimations = (projectId, siteId) =>
  projectId
    ? localEstimations.listByProject(projectId, siteId)
    : { bricks: [], materials: [], costs: [], aiEstimations: [] };

export const syncProjectEstimations = async (projectId, siteId, token) => {
  if (!projectId) return getLocalEstimations(null);
  if (isSupabaseConfigured && supabase) {
    if (!isUuid(projectId)) return getLocalEstimations(null);
    const [bricksRes, matsRes, costsRes, aiRes] = await Promise.all([
      supabase.from('brick_estimations').select('*').eq('project_id', projectId),
      supabase.from('materials').select('*').eq('project_id', projectId),
      supabase.from('cost_estimations').select('*').eq('project_id', projectId),
      supabase
        .from('ai_estimations')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false })
    ]);

    const filterSite = (list) =>
      siteId ? list.filter((item) => String(item.siteId || '') === String(siteId)) : list;

    const data = {
      bricks: filterSite((bricksRes.data || []).map(mapBrick)),
      materials: filterSite((matsRes.data || []).map(mapMaterial)),
      costs: filterSite((costsRes.data || []).map(mapCost)),
      aiEstimations: filterSite((aiRes.data || []).map(mapAi))
    };

    localEstimations.syncFromApi(data, projectId, siteId);
    return localEstimations.listByProject(projectId, siteId);
  }

  try {
    const query = siteId ? `?siteId=${encodeURIComponent(siteId)}` : '';
    const data = await apiRequest(`/estimation/project/${projectId}${query}`, { token });
    if (data) {
      localEstimations.syncFromApi(data, projectId, siteId);
    }
  } catch {
    // Offline fallback
  }
  return localEstimations.listByProject(projectId, siteId);
};

export const runAiEstimationApi = async (payload, token) => {
  if (isSupabaseConfigured) {
    return calculateAiMultiModelEstimate({
      aiFloorArea: payload.floorArea,
      aiNumFloors: payload.numFloors,
      aiQuality: payload.quality,
      aiRegionMultiplier: payload.regionMultiplier,
      aiConcreteGrade: payload.concreteGrade,
      aiWallThickness: payload.wallThickness,
      aiSlabThickness: payload.slabThickness,
      aiSteelPercent: payload.steelPercent,
      aiPlasterThickness: payload.plasterThickness,
      aiPlasterSides: payload.plasterSides,
      aiTileSize: payload.tileSize,
      aiWallAreaRatio: payload.wallAreaRatio,
      aiDoorWindowPct: payload.doorWindowPct,
      aiBrickWastage: payload.brickWastage
    });
  }

  return apiRequest('/estimation/ai-estimate', {
    method: 'POST',
    token,
    body: { ...payload, save: false }
  });
};

export const saveAiEstimate = async ({ projectId, siteId, estimateResult, inputPayload, token }) => {
  if (isSupabaseConfigured && supabase) {
    if (!isUuid(projectId)) throw new Error('Please select a valid project.');
    const result =
      estimateResult ||
      calculateAiMultiModelEstimate({
        aiFloorArea: inputPayload.floorArea,
        aiNumFloors: inputPayload.numFloors,
        aiQuality: inputPayload.quality,
        aiRegionMultiplier: inputPayload.regionMultiplier,
        aiConcreteGrade: inputPayload.concreteGrade,
        aiWallThickness: inputPayload.wallThickness,
        aiSlabThickness: inputPayload.slabThickness,
        aiSteelPercent: inputPayload.steelPercent,
        aiPlasterThickness: inputPayload.plasterThickness,
        aiPlasterSides: inputPayload.plasterSides,
        aiTileSize: inputPayload.tileSize,
        aiWallAreaRatio: inputPayload.wallAreaRatio,
        aiDoorWindowPct: inputPayload.doorWindowPct,
        aiBrickWastage: inputPayload.brickWastage
      });

    const primaryCost = Math.round(Number(result?.primary_cost) || 0);
    const { data: savedAi, error: aiErr } = await supabase
      .from('ai_estimations')
      .insert([
        {
          project_id: projectId,
          site_id: toUuidOrNull(siteId),
          primary_cost: primaryCost,
          models: result?.models || {},
          materials: result?.materials || {},
          timeline_phases: result?.timeline_phases || [],
          input_summary: result?.input_summary || {}
        }
      ])
      .select()
      .single();

    if (aiErr) throw new Error(aiErr.message);

    const { error: costErr } = await supabase.from('cost_estimations').insert([
      {
        project_id: projectId,
        site_id: toUuidOrNull(siteId),
        ai_estimate_id: savedAi.id,
        material_cost: Math.round(primaryCost * 0.6),
        labor_cost: Math.round(primaryCost * 0.25),
        transport_cost: Math.round(primaryCost * 0.08),
        misc_cost: Math.round(primaryCost * 0.07),
        total_estimated_cost: primaryCost,
        quality_tier: inputPayload?.quality || result?.input_summary?.quality || null,
        total_built_up_area: result?.input_summary?.built_up_area_sqft || null,
        models: result?.models || null,
        is_ai_estimate: true
      }
    ]);
    if (costErr) throw new Error(costErr.message);

    const synced = await syncProjectEstimations(projectId, siteId, token);
    return synced?.aiEstimations?.[0] || mapAi(savedAi);
  }

  const serverRes = await apiRequest('/estimation/ai-estimate', {
    method: 'POST',
    token,
    body: { save: true, projectId, siteId: siteId || null, ...inputPayload }
  });
  if (projectId) {
    const synced = await syncProjectEstimations(projectId, siteId, token);
    if (synced?.aiEstimations?.length > 0) {
      return synced.aiEstimations[0];
    }
  }
  return serverRes || estimateResult;
};

export const saveBrickEstimate = async ({ projectId, siteId, brickResult, rawInputs, token }) => {
  if (isSupabaseConfigured && supabase) {
    if (!isUuid(projectId)) throw new Error('Please select a valid project.');
    const t = parseFloat(rawInputs?.thickness ?? rawInputs?.wallThickness) || 9;
    const { data, error } = await supabase
      .from('brick_estimations')
      .insert([
        {
          project_id: projectId,
          site_id: toUuidOrNull(siteId),
          length: parseFloat(rawInputs?.length ?? rawInputs?.wallLength) || 0,
          width: t,
          height: parseFloat(rawInputs?.height ?? rawInputs?.wallHeight) || 0,
          thickness: t,
          bricks_needed: Number(brickResult?.bricksNeeded) || 0
        }
      ])
      .select()
      .single();
    if (error) throw new Error(error.message);
    await syncProjectEstimations(projectId, siteId, token);
    return mapBrick(data);
  }

  const serverRes = await apiRequest('/estimation/bricks', {
    method: 'POST',
    token,
    body: { projectId, siteId: siteId || null, ...rawInputs }
  });
  if (projectId) await syncProjectEstimations(projectId, siteId, token);
  return serverRes || brickResult;
};

export const saveConcreteEstimate = async ({ projectId, siteId, matResult, rawInputs, token }) => {
  if (isSupabaseConfigured && supabase) {
    if (!isUuid(projectId)) throw new Error('Please select a valid project.');
    const mats = Array.isArray(matResult?.materials) ? matResult.materials : [];
    const rows = mats.map((m) => ({
      project_id: projectId,
      site_id: toUuidOrNull(siteId),
      name: m.name,
      quantity: Number(m.quantity) || 0,
      unit: m.unit || 'units',
      unit_cost: Number(m.unitCost) || 0,
      total_cost: Number(m.totalCost) || 0
    }));
    if (rows.length > 0) {
      const { error } = await supabase.from('materials').insert(rows);
      if (error) throw new Error(error.message);
    }
    await syncProjectEstimations(projectId, siteId, token);
    return matResult;
  }

  const serverRes = await apiRequest('/estimation/materials', {
    method: 'POST',
    token,
    body: { projectId, siteId: siteId || null, ...rawInputs }
  });
  if (projectId) await syncProjectEstimations(projectId, siteId, token);
  return serverRes || matResult;
};

export const saveMaterialPackageEstimate = async ({ projectId, siteId, materialItem }) => {
  if (isSupabaseConfigured && supabase) {
    if (!isUuid(projectId)) throw new Error('Please select a valid project.');
    const { data, error } = await supabase
      .from('materials')
      .insert([
        {
          project_id: projectId,
          site_id: toUuidOrNull(siteId),
          name: materialItem.name || materialItem.materialName || 'Material',
          quantity: Number(materialItem.quantity) || 0,
          unit: materialItem.unit || 'units',
          unit_cost: Number(materialItem.unitCost || materialItem.unitPrice) || 0,
          total_cost: Number(materialItem.totalCost) || 0
        }
      ])
      .select()
      .single();
    if (error) throw new Error(error.message);
    return mapMaterial(data);
  }

  return localEstimations.saveMaterial({
    projectId,
    siteId: siteId || null,
    ...materialItem
  });
};

export const saveBOQEstimate = async ({ projectId, siteId, costResult, rawInputs, token }) => {
  if (isSupabaseConfigured && supabase) {
    if (!isUuid(projectId)) throw new Error('Please select a valid project.');
    const total = Number(costResult?.totalEstimatedBudget || costResult?.totalEstimatedCost) || 0;
    const { data, error } = await supabase
      .from('cost_estimations')
      .insert([
        {
          project_id: projectId,
          site_id: toUuidOrNull(siteId),
          material_cost: total * 0.6,
          labor_cost: total * 0.25,
          transport_cost: total * 0.08,
          misc_cost: total * 0.07,
          total_estimated_cost: total,
          quality_tier: costResult?.qualityTier || null,
          total_built_up_area: costResult?.totalBuiltUpArea || null
        }
      ])
      .select()
      .single();
    if (error) throw new Error(error.message);
    await syncProjectEstimations(projectId, siteId, token);
    return mapCost(data);
  }

  const serverRes = await apiRequest('/estimation/cost', {
    method: 'POST',
    token,
    body: { projectId, siteId: siteId || null, ...rawInputs }
  });
  if (projectId) await syncProjectEstimations(projectId, siteId, token);
  return serverRes || costResult;
};

export const deleteEstimationRecord = async (type, id, token, projectId, siteId) => {
  if (isSupabaseConfigured && supabase) {
    if (!isUuid(id)) {
      localEstimations.delete(type, id);
      return;
    }
    let table = null;
    if (type === 'brick' || type === 'bricks') table = 'brick_estimations';
    else if (type === 'material' || type === 'materials') table = 'materials';
    else if (type === 'cost' || type === 'costs') table = 'cost_estimations';
    else if (type === 'ai' || type === 'aiEstimations') table = 'ai_estimations';

    if (table) {
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) throw new Error(error.message);
    }
    localEstimations.delete(type, id);
    if (projectId) await syncProjectEstimations(projectId, siteId, token);
    return;
  }

  await apiRequest(`/estimation/${type}/${id}`, {
    method: 'DELETE',
    token
  });
  localEstimations.delete(type, id);
  if (projectId) await syncProjectEstimations(projectId, siteId, token);
};
