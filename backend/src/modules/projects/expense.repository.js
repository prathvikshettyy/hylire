const supabase = require('../../config/supabase');
const { getStore, saveStore } = require('../../config/database');
const { isUuid } = require('../../utils/supabaseMappers');

const mapExpense = (row) =>
  row
    ? {
        id: row.id,
        projectId: row.project_id ?? row.projectId ?? null,
        amount: Number(row.amount) || 0,
        category: row.category || 'General Expense',
        description: row.description || '',
        vendor: row.vendor || '',
        date: row.date ?? row.created_at ?? row.createdAt,
        createdAt: row.created_at ?? row.createdAt
      }
    : null;

const expenseRepository = {
  async listByProject(projectId) {
    if (supabase) {
      if (!isUuid(projectId)) return [];
      const { data, error } = await supabase
        .from('expenses')
        .select('*')
        .eq('project_id', projectId)
        .order('date', { ascending: false });
      if (error) throw error;
      return (data || []).map(mapExpense);
    }
    const store = getStore();
    return (store.expenses || [])
      .filter((e) => e.projectId === projectId)
      .sort((a, b) => new Date(b.date || b.createdAt || 0) - new Date(a.date || a.createdAt || 0));
  },

  async create(projectId, expense) {
    const amount = Number(expense.amount) || 0;
    if (amount <= 0) {
      throw new Error('Expense amount must be greater than zero.');
    }

    if (supabase) {
      if (!isUuid(projectId)) {
        throw new Error('Valid project UUID is required to record an expense in Supabase.');
      }
      const nowIso = expense.date || new Date().toISOString();
      const { data, error } = await supabase
        .from('expenses')
        .insert([
          {
            project_id: projectId,
            amount,
            category: expense.category || 'General Expense',
            description: expense.description || '',
            vendor: expense.vendor || '',
            date: nowIso
          }
        ])
        .select()
        .single();
      if (error) throw error;
      return mapExpense(data);
    }

    const newExpense = {
      id: expense.id || `exp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      projectId,
      amount,
      category: expense.category || 'General Expense',
      description: expense.description || '',
      vendor: expense.vendor || '',
      date: expense.date || new Date().toISOString(),
      createdAt: expense.createdAt || new Date().toISOString()
    };
    const store = getStore();
    if (!store.expenses) store.expenses = [];
    store.expenses.unshift(newExpense);
    saveStore(store);
    return newExpense;
  },

  async delete(id) {
    if (supabase) {
      if (!isUuid(id)) return false;
      const { error } = await supabase.from('expenses').delete().eq('id', id);
      if (error) throw error;
      return true;
    }
    const store = getStore();
    if (!store.expenses) return false;
    const idx = store.expenses.findIndex((e) => e.id === id);
    if (idx === -1) return false;
    store.expenses.splice(idx, 1);
    saveStore(store);
    return true;
  }
};

module.exports = expenseRepository;
