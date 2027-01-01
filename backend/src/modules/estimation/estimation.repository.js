const supabase = require('../../config/supabase');
const { getStore, saveStore } = require('../../config/database');
const { isUuid, toUuidOrNull, mapMaterial, mapBrick, mapCost, mapAi } = require('../../utils/supabaseMappers');

const materials = {
  async listByProject(projectId) {
    if (supabase) {
      if (!isUuid(projectId)) return [];
      const { data, error } = await supabase.from('materials').select('*').eq('project_id', projectId);
      if (error) throw error;
      return (data || []).map(mapMaterial);
    }
    const store = getStore();
    return store.materials.filter((m) => m.projectId === projectId);
  },

  async create(material) {
    if (supabase) {
      if (!isUuid(material.projectId)) {
        throw new Error('Valid project UUID is required for material entry.');
      }
      const { data, error } = await supabase
        .from('materials')
        .insert([
          {
            project_id: material.projectId,
            site_id: toUuidOrNull(material.siteId),
            name: material.name,
            quantity: material.quantity,
            unit: material.unit,
            unit_cost: material.unitCost,
            total_cost: material.totalCost
          }
        ])
        .select()
        .single();
      if (error) throw error;
      return mapMaterial(data);
    }
    const newMat = {
      ...material,
      id: material.id || `m-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      createdAt: material.createdAt || new Date().toISOString()
    };
    const store = getStore();
    store.materials.push(newMat);
    saveStore(store);
    return newMat;
  },

  async delete(id) {
    if (supabase) {
      if (!isUuid(id)) return false;
      const { error } = await supabase.from('materials').delete().eq('id', id);
      if (error) throw error;
      return true;
    }
    const store = getStore();
    const idx = store.materials.findIndex((m) => m.id === id);
    if (idx === -1) return false;
    store.materials.splice(idx, 1);
    saveStore(store);
    return true;
  }
};

const brickEstimations = {
  async listByProject(projectId) {
    if (supabase) {
      if (!isUuid(projectId)) return [];
      const { data, error } = await supabase.from('brick_estimations').select('*').eq('project_id', projectId);
      if (error) throw error;
      return (data || []).map(mapBrick);
    }
    const store = getStore();
    return store.brickEstimations.filter((be) => be.projectId === projectId);
  },

  async create(estimation) {
    if (supabase) {
      const { data, error } = await supabase
        .from('brick_estimations')
        .insert([
          {
            project_id: toUuidOrNull(estimation.projectId),
            site_id: toUuidOrNull(estimation.siteId),
            length: estimation.length,
            width: estimation.width,
            height: estimation.height,
            thickness: estimation.thickness,
            bricks_needed: estimation.bricksNeeded
          }
        ])
        .select()
        .single();
      if (error) throw error;
      return mapBrick(data);
    }
    const newBe = {
      ...estimation,
      id: estimation.id || `be-${Date.now()}`,
      createdAt: estimation.createdAt || new Date().toISOString()
    };
    const store = getStore();
    store.brickEstimations.push(newBe);
    saveStore(store);
    return newBe;
  },

  async delete(id) {
    if (supabase) {
      if (!isUuid(id)) return false;
      const { error } = await supabase.from('brick_estimations').delete().eq('id', id);
      if (error) throw error;
      return true;
    }
    const store = getStore();
    const idx = store.brickEstimations.findIndex((be) => be.id === id);
    if (idx === -1) return false;
    store.brickEstimations.splice(idx, 1);
    saveStore(store);
    return true;
  }
};

const costEstimations = {
  async listByProject(projectId) {
    if (supabase) {
      if (!isUuid(projectId)) return [];
      const { data, error } = await supabase.from('cost_estimations').select('*').eq('project_id', projectId);
      if (error) throw error;
      return (data || []).map(mapCost);
    }
    const store = getStore();
    return store.costEstimations.filter((ce) => ce.projectId === projectId);
  },

  async create(estimation) {
    if (supabase) {
      const { data, error } = await supabase
        .from('cost_estimations')
        .insert([
          {
            project_id: toUuidOrNull(estimation.projectId),
            site_id: toUuidOrNull(estimation.siteId),
            ai_estimate_id: toUuidOrNull(estimation.aiEstimateId),
            material_cost: estimation.materialCost || 0,
            labor_cost: estimation.laborCost || 0,
            transport_cost: estimation.transportCost || 0,
            misc_cost: estimation.miscCost || 0,
            total_estimated_cost: estimation.totalEstimatedCost || 0,
            quality_tier: estimation.qualityTier || null,
            total_built_up_area: estimation.totalBuiltUpArea || null,
            models: estimation.models || null,
            is_ai_estimate: Boolean(estimation.isAiEstimate)
          }
        ])
        .select()
        .single();
      if (error) throw error;
      return mapCost(data);
    }
    const newCe = {
      ...estimation,
      id: estimation.id || `ce-${Date.now()}`,
      createdAt: estimation.createdAt || new Date().toISOString()
    };
    const store = getStore();
    store.costEstimations.push(newCe);
    saveStore(store);
    return newCe;
  },

  async delete(id) {
    if (supabase) {
      if (!isUuid(id)) return false;
      const { error } = await supabase.from('cost_estimations').delete().eq('id', id);
      if (error) throw error;
      return true;
    }
    const store = getStore();
    const idx = store.costEstimations.findIndex((ce) => ce.id === id);
    if (idx === -1) return false;
    store.costEstimations.splice(idx, 1);
    saveStore(store);
    return true;
  }
};

const aiEstimations = {
  async listByProject(projectId) {
    if (supabase) {
      if (!isUuid(projectId)) return [];
      const { data, error } = await supabase
        .from('ai_estimations')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []).map(mapAi);
    }
    const store = getStore();
    return (store.aiEstimations || []).filter((ae) => ae.projectId === projectId);
  },

  async create(estimation) {
    if (supabase) {
      const payload = {
        project_id: toUuidOrNull(estimation.projectId),
        site_id: toUuidOrNull(estimation.siteId),
        primary_cost: Number(estimation.primary_cost) || 0,
        models: estimation.models || {},
        materials: estimation.materials || {},
        timeline_phases: estimation.timeline_phases || [],
        input_summary: estimation.input_summary || {}
      };
      if (isUuid(estimation.id)) payload.id = estimation.id;
      const { data, error } = await supabase.from('ai_estimations').insert([payload]).select().single();
      if (error) throw error;
      return mapAi(data);
    }
    const newAi = {
      ...estimation,
      id: estimation.id || `ai-${Date.now()}`,
      createdAt: estimation.createdAt || new Date().toISOString()
    };
    const store = getStore();
    if (!store.aiEstimations) store.aiEstimations = [];
    const existingIdx = store.aiEstimations.findIndex((ae) => ae.id === newAi.id);
    if (existingIdx !== -1) {
      store.aiEstimations[existingIdx] = { ...store.aiEstimations[existingIdx], ...newAi };
      saveStore(store);
      return store.aiEstimations[existingIdx];
    }
    store.aiEstimations.unshift(newAi);
    saveStore(store);
    return newAi;
  },

  async delete(id) {
    if (supabase) {
      if (!isUuid(id)) return false;
      const { error } = await supabase.from('ai_estimations').delete().eq('id', id);
      if (error) throw error;
      return true;
    }
    const store = getStore();
    if (!store.aiEstimations) store.aiEstimations = [];
    const idx = store.aiEstimations.findIndex((ae) => ae.id === id);
    if (idx === -1) return false;
    store.aiEstimations.splice(idx, 1);
    store.costEstimations = (store.costEstimations || []).filter((ce) => ce.aiEstimateId !== id);
    saveStore(store);
    return true;
  }
};

module.exports = {
  materials,
  brickEstimations,
  costEstimations,
  aiEstimations
};
