const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isUuid = (val) => typeof val === 'string' && UUID_RE.test(val.trim());

export const toUuidOrNull = (val) => (isUuid(val) ? val.trim() : null);

export const mapUser = (row) =>
  row
    ? {
        id: row.id,
        email: row.email,
        fullName: row.full_name ?? row.fullName ?? '',
        role: String(row.role || 'worker').toLowerCase(),
        createdAt: row.created_at ?? row.createdAt
      }
    : null;

export const mapProject = (row) =>
  row
    ? {
        id: row.id,
        name: row.name,
        description: row.description ?? '',
        clientId: row.client_id ?? row.clientId ?? null,
        status: row.status || 'planning',
        startDate: row.start_date ?? row.startDate ?? '',
        endDate: row.end_date ?? row.endDate ?? '',
        budget: Number(row.budget) || 0,
        spent: Number(row.spent) || 0,
        createdAt: row.created_at ?? row.createdAt,
        updatedAt: row.updated_at ?? row.updatedAt
      }
    : null;

export const mapSite = (row) =>
  row
    ? {
        id: row.id,
        projectId: row.project_id ?? row.projectId ?? null,
        name: row.name,
        address: row.address ?? '',
        engineerId: row.engineer_id ?? row.engineerId ?? null,
        status: row.status || 'active',
        createdAt: row.created_at ?? row.createdAt,
        updatedAt: row.updated_at ?? row.updatedAt
      }
    : null;

export const mapTask = (row) => {
  if (!row) return null;
  const st = row.status || row.stage || 'todo';
  return {
    id: row.id,
    siteId: row.site_id ?? row.siteId ?? null,
    name: row.name,
    description: row.description ?? '',
    assignedTo: row.assigned_to ?? row.assignedTo ?? null,
    status: st,
    stage: st,
    priority: row.priority || 'medium',
    deadline: row.deadline ?? '',
    createdAt: row.created_at ?? row.createdAt,
    updatedAt: row.updated_at ?? row.updatedAt
  };
};

export const mapExpense = (row) =>
  row
    ? {
        id: row.id,
        projectId: row.project_id ?? row.projectId ?? null,
        amount: Number(row.amount) || 0,
        category: row.category || 'General Expense',
        description: row.description ?? '',
        vendor: row.vendor ?? '',
        date: row.date ?? row.created_at ?? row.createdAt,
        createdAt: row.created_at ?? row.createdAt
      }
    : null;

export const mapMaterial = (row) =>
  row
    ? {
        id: row.id,
        projectId: row.project_id ?? row.projectId ?? null,
        siteId: row.site_id ?? row.siteId ?? null,
        name: row.name,
        quantity: Number(row.quantity) || 0,
        unit: row.unit,
        unitCost: Number(row.unit_cost ?? row.unitCost) || 0,
        totalCost: Number(row.total_cost ?? row.totalCost) || 0,
        createdAt: row.created_at ?? row.createdAt
      }
    : null;

export const mapBrick = (row) =>
  row
    ? {
        id: row.id,
        projectId: row.project_id ?? row.projectId ?? null,
        siteId: row.site_id ?? row.siteId ?? null,
        length: Number(row.length) || 0,
        width: Number(row.width) || 0,
        height: Number(row.height) || 0,
        thickness: Number(row.thickness) || 0,
        bricksNeeded: Number(row.bricks_needed ?? row.bricksNeeded) || 0,
        createdAt: row.created_at ?? row.createdAt
      }
    : null;

export const mapCost = (row) =>
  row
    ? {
        id: row.id,
        projectId: row.project_id ?? row.projectId ?? null,
        siteId: row.site_id ?? row.siteId ?? null,
        aiEstimateId: row.ai_estimate_id ?? row.aiEstimateId ?? null,
        materialCost: Number(row.material_cost ?? row.materialCost) || 0,
        laborCost: Number(row.labor_cost ?? row.laborCost) || 0,
        transportCost: Number(row.transport_cost ?? row.transportCost) || 0,
        miscCost: Number(row.misc_cost ?? row.miscCost) || 0,
        totalEstimatedCost: Number(row.total_estimated_cost ?? row.totalEstimatedCost) || 0,
        qualityTier: row.quality_tier ?? row.qualityTier ?? null,
        totalBuiltUpArea: Number(row.total_built_up_area ?? row.totalBuiltUpArea) || 0,
        models: row.models ?? null,
        isAiEstimate: Boolean(row.is_ai_estimate ?? row.isAiEstimate),
        createdAt: row.created_at ?? row.createdAt
      }
    : null;

export const mapAi = (row) =>
  row
    ? {
        id: row.id,
        projectId: row.project_id ?? row.projectId ?? null,
        siteId: row.site_id ?? row.siteId ?? null,
        primary_cost: Number(row.primary_cost) || 0,
        models: row.models || {},
        materials: row.materials || {},
        timeline_phases: row.timeline_phases || [],
        input_summary: row.input_summary || {},
        createdAt: row.created_at ?? row.createdAt
      }
    : null;

export const mapDocument = (row) =>
  row
    ? {
        id: row.id,
        projectId: row.project_id ?? row.projectId ?? null,
        name: row.name,
        fileUrl: row.file_url ?? row.fileUrl ?? '',
        fileType: row.file_type ?? row.fileType ?? '',
        fileSize: row.file_size ?? row.fileSize ?? '',
        category: row.category || 'General',
        uploadedBy: row.uploaded_by_name ?? row.uploaded_by ?? row.uploadedBy ?? '',
        uploadedById: row.uploaded_by ?? null,
        createdAt: row.created_at ?? row.createdAt
      }
    : null;

export const mapChat = (row) =>
  row
    ? {
        id: row.id,
        projectId: row.project_id ?? row.projectId ?? null,
        senderId: row.sender_id ?? row.senderId ?? null,
        senderName: row.sender_name ?? row.senderName ?? '',
        role: row.role ?? '',
        messageText: row.message_text ?? row.messageText ?? '',
        fileUrl: row.file_url ?? row.fileUrl ?? null,
        createdAt: row.created_at ?? row.createdAt
      }
    : null;

export const mapUpdate = (row) =>
  row
    ? {
        id: row.id,
        projectId: row.project_id ?? row.projectId ?? null,
        projectName: row.project_name ?? row.projectName ?? 'General',
        senderName: row.sender_name ?? row.senderName ?? '',
        role: row.role ?? '',
        message: row.message ?? '',
        category: row.category || 'Site Milestone',
        accentColor: row.accent_color ?? row.accentColor ?? null,
        createdAt: row.created_at ?? row.createdAt
      }
    : null;
