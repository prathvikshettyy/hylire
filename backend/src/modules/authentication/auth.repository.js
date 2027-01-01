const supabase = require('../../config/supabase');
const { getStore, saveStore } = require('../../config/database');
const { isUuid, mapUser } = require('../../utils/supabaseMappers');

const authRepository = {
  async findByEmail(email) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail) return null;
    if (supabase) {
      const { data, error } = await supabase.from('users').select('*').ilike('email', cleanEmail).maybeSingle();
      if (error) throw error;
      if (data) return mapUser(data);
    }
    const store = getStore();
    return store.users.find((u) => String(u.email || '').trim().toLowerCase() === cleanEmail) || null;
  },

  async findById(id) {
    if (supabase && isUuid(id)) {
      const { data, error } = await supabase.from('users').select('*').eq('id', id).maybeSingle();
      if (error) throw error;
      if (data) return mapUser(data);
    }
    const store = getStore();
    return store.users.find((u) => u.id === id) || null;
  },

  async create(user) {
    const newUser = { id: `u-${Date.now()}`, ...user, createdAt: new Date().toISOString() };
    if (supabase) {
      const { data, error } = await supabase
        .from('users')
        .insert([
          {
            email: String(user.email).trim().toLowerCase(),
            password_hash: user.password || '',
            full_name: user.fullName,
            role: user.role
          }
        ])
        .select()
        .single();
      if (error) throw error;
      return mapUser(data);
    }
    const store = getStore();
    store.users.push(newUser);
    saveStore(store);
    return newUser;
  },

  async listAll() {
    if (supabase) {
      const { data, error } = await supabase.from('users').select('*').order('created_at', { ascending: true });
      if (error) throw error;
      if (data) return data.map(mapUser);
    }
    const store = getStore();
    return store.users;
  }
};

module.exports = authRepository;
