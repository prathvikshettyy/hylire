-- =============================================================================
-- HYLIRE CONSTRUCTION MANAGEMENT PORTAL
-- PostgreSQL Database Schema for Supabase (RLS enabled on all public tables)
-- =============================================================================

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL DEFAULT '',
  full_name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'builder', 'engineer', 'contractor', 'worker', 'client')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. PROJECTS TABLE
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT DEFAULT '',
  client_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'planning' CHECK (status IN ('planning', 'active', 'in-progress', 'completed', 'on-hold')),
  start_date DATE,
  end_date DATE,
  budget NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
  spent NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. SITES TABLE
CREATE TABLE IF NOT EXISTS public.sites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  address TEXT DEFAULT '',
  engineer_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'inactive', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. TASKS TABLE
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id UUID NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT DEFAULT '',
  assigned_to UUID REFERENCES public.users(id) ON DELETE SET NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in-progress', 'in_progress', 'in-review', 'in_review', 'done', 'completed')),
  priority VARCHAR(50) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  deadline DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. MATERIALS TABLE
CREATE TABLE IF NOT EXISTS public.materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  site_id UUID REFERENCES public.sites(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  quantity NUMERIC(12, 2) NOT NULL,
  unit VARCHAR(50) NOT NULL,
  unit_cost NUMERIC(12, 2) NOT NULL,
  total_cost NUMERIC(15, 2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. BRICK ESTIMATIONS TABLE
CREATE TABLE IF NOT EXISTS public.brick_estimations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  site_id UUID REFERENCES public.sites(id) ON DELETE SET NULL,
  length NUMERIC(10, 2) NOT NULL,
  width NUMERIC(10, 2) NOT NULL,
  height NUMERIC(10, 2) NOT NULL,
  thickness NUMERIC(10, 2) NOT NULL,
  bricks_needed INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. AI ESTIMATIONS TABLE
CREATE TABLE IF NOT EXISTS public.ai_estimations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  site_id UUID REFERENCES public.sites(id) ON DELETE SET NULL,
  primary_cost NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
  models JSONB NOT NULL DEFAULT '{}'::jsonb,
  materials JSONB NOT NULL DEFAULT '{}'::jsonb,
  timeline_phases JSONB NOT NULL DEFAULT '[]'::jsonb,
  input_summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. COST ESTIMATIONS TABLE
CREATE TABLE IF NOT EXISTS public.cost_estimations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  site_id UUID REFERENCES public.sites(id) ON DELETE SET NULL,
  ai_estimate_id UUID REFERENCES public.ai_estimations(id) ON DELETE CASCADE,
  material_cost NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
  labor_cost NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
  transport_cost NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
  misc_cost NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
  total_estimated_cost NUMERIC(15, 2) NOT NULL,
  quality_tier VARCHAR(50),
  total_built_up_area NUMERIC(12, 2),
  models JSONB,
  is_ai_estimate BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. EXPENSES TABLE
CREATE TABLE IF NOT EXISTS public.expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  amount NUMERIC(15, 2) NOT NULL CHECK (amount > 0),
  category VARCHAR(100) NOT NULL DEFAULT 'General Expense',
  description TEXT DEFAULT '',
  vendor VARCHAR(255) DEFAULT '',
  date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. DOCUMENTS TABLE
CREATE TABLE IF NOT EXISTS public.documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  file_url TEXT NOT NULL,
  file_type VARCHAR(100) NOT NULL,
  file_size VARCHAR(50),
  category VARCHAR(100) NOT NULL DEFAULT 'General',
  uploaded_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  uploaded_by_name VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. CHAT MESSAGES TABLE
CREATE TABLE IF NOT EXISTS public.chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  sender_name VARCHAR(255),
  role VARCHAR(50),
  message_text TEXT NOT NULL,
  file_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. PROJECT UPDATES TABLE
CREATE TABLE IF NOT EXISTS public.project_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  project_name VARCHAR(255),
  sender_name VARCHAR(255) NOT NULL,
  role VARCHAR(50),
  message TEXT NOT NULL,
  category VARCHAR(100) NOT NULL DEFAULT 'Site Milestone',
  accent_color VARCHAR(60),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- FOREIGN KEY & QUERY INDEXES
CREATE INDEX IF NOT EXISTS idx_projects_client ON public.projects(client_id);
CREATE INDEX IF NOT EXISTS idx_sites_project ON public.sites(project_id);
CREATE INDEX IF NOT EXISTS idx_sites_engineer ON public.sites(engineer_id);
CREATE INDEX IF NOT EXISTS idx_tasks_site ON public.tasks(site_id);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned ON public.tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_materials_project ON public.materials(project_id);
CREATE INDEX IF NOT EXISTS idx_materials_site ON public.materials(site_id);
CREATE INDEX IF NOT EXISTS idx_brick_project ON public.brick_estimations(project_id);
CREATE INDEX IF NOT EXISTS idx_brick_site ON public.brick_estimations(site_id);
CREATE INDEX IF NOT EXISTS idx_ai_project ON public.ai_estimations(project_id);
CREATE INDEX IF NOT EXISTS idx_ai_site ON public.ai_estimations(site_id);
CREATE INDEX IF NOT EXISTS idx_cost_project ON public.cost_estimations(project_id);
CREATE INDEX IF NOT EXISTS idx_cost_site ON public.cost_estimations(site_id);
CREATE INDEX IF NOT EXISTS idx_cost_ai_estimate ON public.cost_estimations(ai_estimate_id);
CREATE INDEX IF NOT EXISTS idx_expenses_project ON public.expenses(project_id);
CREATE INDEX IF NOT EXISTS idx_documents_project ON public.documents(project_id);
CREATE INDEX IF NOT EXISTS idx_documents_uploaded_by ON public.documents(uploaded_by);
CREATE INDEX IF NOT EXISTS idx_chat_project_created ON public.chat_messages(project_id, created_at);
CREATE INDEX IF NOT EXISTS idx_chat_sender ON public.chat_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_updates_project ON public.project_updates(project_id);
CREATE INDEX IF NOT EXISTS idx_updates_created ON public.project_updates(created_at DESC);

-- ROW LEVEL SECURITY (backend connects via server-only secret/service_role key)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brick_estimations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_estimations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cost_estimations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_updates ENABLE ROW LEVEL SECURITY;
