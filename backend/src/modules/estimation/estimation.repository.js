const supabase = require('../../config/supabase');
const { getStore, saveStore } = require('../../config/database');

const materials = {
  async listByProject(projectId) {
    if (supabase) {
      const { data, error } = await supabase.from('materials').select('*').eq('project_id', projectId);
      if (error) throw error;
      if (data) return data;
    }
    const store = getStore();
    return store.materials.filter((m) => m.projectId === projectId);
  },

  async create(material) {
    const newMat = {
      ...material,
      id: material.id || `m-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      createdAt: material.createdAt || new Date().toISOString()
    };
    if (supabase) {
      const { data, error } = await supabase
        .from('materials')
        .insert([
          {
            project_id: material.projectId,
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
      newMat.id = data.id;
    }
    const store = getStore();
    store.materials.push(newMat);
    saveStore(store);
    return newMat;
  },

  async delete(id) {
    if (supabase) {
      const { error } = await supabase.from('materials').delete().eq('id', id);
      if (error) throw error;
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
      const { data, error } = await supabase.from('brick_estimations').select('*').eq('project_id', projectId);
      if (error) throw error;
      if (data) return data;
    }
    const store = getStore();
    return store.brickEstimations.filter((be) => be.projectId === projectId);
  },

  async create(estimation) {
    const newBe = {
      ...estimation,
      id: estimation.id || `be-${Date.now()}`,
      createdAt: estimation.createdAt || new Date().toISOString()
    };
    if (supabase) {
      const { data, error } = await supabase
        .from('brick_estimations')
        .insert([
          {
            project_id: estimation.projectId,
            site_id: estimation.siteId,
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
      newBe.id = data.id;
    }
    const store = getStore();
    store.brickEstimations.push(newBe);
    saveStore(store);
    return newBe;
  },

  async delete(id) {
    if (supabase) {
      const { error } = await supabase.from('brick_estimations').delete().eq('id', id);
      if (error) throw error;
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
      const { data, error } = await supabase.from('cost_estimations').select('*').eq('project_id', projectId);
      if (error) throw error;
      if (data) return data;
    }
    const store = getStore();
    return store.costEstimations.filter((ce) => ce.projectId === projectId);
  },

  async create(estimation) {
    const newCe = {
      ...estimation,
      id: estimation.id || `ce-${Date.now()}`,
      createdAt: estimation.createdAt || new Date().toISOString()
    };
    if (supabase) {
      const { data, error } = await supabase
        .from('cost_estimations')
        .insert([
          {
            project_id: estimation.projectId,
            material_cost: estimation.materialCost,
            labor_cost: estimation.laborCost,
            transport_cost: estimation.transportCost,
            misc_cost: estimation.miscCost,
            total_estimated_cost: estimation.totalEstimatedCost
          }
        ])
        .select()
        .single();
      if (error) throw error;
      newCe.id = data.id;
    }
    const store = getStore();
    store.costEstimations.push(newCe);
    saveStore(store);
    return newCe;
  },

  async delete(id) {
    if (supabase) {
      const { error } = await supabase.from('cost_estimations').delete().eq('id', id);
      if (error) throw error;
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
    const store = getStore();
    return (store.aiEstimations || []).filter((ae) => ae.projectId === projectId);
  },

  async create(estimation) {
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
