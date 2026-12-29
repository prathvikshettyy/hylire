const supabase = require('../../config/supabase');
const { getStore, saveStore } = require('../../config/database');

const authRepository = {
  async findByEmail(email) {
    if (supabase) {
      const { data, error } = await supabase.from('users').select('*').eq('email', email).single();
      if (error && error.code !== 'PGRST116') throw error;
      if (data) return data;
    }
    const store = getStore();
    return store.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  },

  async findById(id) {
    if (supabase) {
      const { data, error } = await supabase.from('users').select('*').eq('id', id).single();
      if (error) throw error;
      if (data) return data;
    }
    const store = getStore();
    return store.users.find((u) => u.id === id);
  },

  async create(user) {
    const newUser = { id: `u-${Date.now()}`, ...user, createdAt: new Date().toISOString() };
    if (supabase) {
      const { data, error } = await supabase
        .from('users')
        .insert([
          {
            email: user.email,
            full_name: user.fullName,
            role: user.role
          }
        ])
        .select()
        .single();
      if (error) throw error;
      newUser.id = data.id;
    }
    const store = getStore();
    store.users.push(newUser);
    saveStore(store);
    return newUser;
  },

  async listAll() {
    if (supabase) {
      const { data, error } = await supabase.from('users').select('*');
      if (error) throw error;
      if (data && data.length > 0) return data;
    }
    const store = getStore();
    return store.users;
  }
};

module.exports = authRepository;
