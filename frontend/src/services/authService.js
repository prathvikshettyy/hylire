import { supabase, isSupabaseConfigured, USER_PUBLIC_COLUMNS } from '../lib/supabase';
import { mapUser } from '../lib/supabaseMappers';
import { apiRequest } from './api';
import { DEFAULT_INITIAL_STATE, STORAGE_KEY, getLocalStore } from '../utils/localStore';

const buildSafeUser = (authUser, profileRow) => {
  const mappedProfile = mapUser(profileRow);
  const trustedRole = String(
    authUser?.app_metadata?.role || mappedProfile?.role || 'worker'
  ).toLowerCase();
  return {
    id: authUser.id,
    email: authUser.email || mappedProfile?.email || '',
    fullName:
      mappedProfile?.fullName ||
      authUser.user_metadata?.full_name ||
      authUser.email ||
      'Team Member',
    role: trustedRole,
    createdAt: mappedProfile?.createdAt || authUser.created_at
  };
};

export const getStoredSession = () => {
  const savedUser = localStorage.getItem('hylire_user') || sessionStorage.getItem('hylire_user');
  const savedToken = localStorage.getItem('hylire_token') || sessionStorage.getItem('hylire_token');

  if (!savedUser || !savedToken) {
    return { user: null, token: null };
  }

  try {
    const parsed = JSON.parse(savedUser);
    if (parsed && typeof parsed === 'object') {
      return { user: parsed, token: savedToken };
    }
  } catch (err) {
    console.error('Failed to parse cached session:', err);
  }

  clearStoredSession();
  return { user: null, token: null };
};

export const persistSession = (user, token) => {
  localStorage.setItem('hylire_user', JSON.stringify(user));
  localStorage.setItem('hylire_token', token);
  sessionStorage.setItem('hylire_user', JSON.stringify(user));
  sessionStorage.setItem('hylire_token', token);
};

export const clearStoredSession = () => {
  localStorage.removeItem('hylire_user');
  localStorage.removeItem('hylire_token');
  sessionStorage.removeItem('hylire_user');
  sessionStorage.removeItem('hylire_token');
};

export const clearWorkspaceCache = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('hylire_db_store');
  } catch {
    // Ignore storage errors
  }
};

export const fetchUserFromSession = async (session) => {
  if (!supabase || !session?.user) return null;
  let profileRow = null;
  try {
    const { data } = await supabase
      .from('users')
      .select(USER_PUBLIC_COLUMNS)
      .eq('id', session.user.id)
      .maybeSingle();
    profileRow = data;
  } catch {
    // Fall back to JWT app_metadata + user_metadata display name
  }
  const safeUser = buildSafeUser(session.user, profileRow);
  persistSession(safeUser, session.access_token);
  return { user: safeUser, token: session.access_token };
};

export const restoreSession = async () => {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.auth.getSession();
      if (!error && data?.session) {
        return await fetchUserFromSession(data.session);
      }
      clearStoredSession();
      return { user: null, token: null };
    } catch {
      return getStoredSession();
    }
  }
  return getStoredSession();
};

export const loginUser = async (email, password) => {
  const cleanEmail = String(email || '').trim().toLowerCase();

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password
    });

    if (error || !data?.session || !data?.user) {
      return {
        success: false,
        error: error?.message || 'Invalid email or password.'
      };
    }

    const hydrated = await fetchUserFromSession(data.session);
    return {
      success: true,
      user: hydrated.user,
      token: hydrated.token
    };
  }

  try {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email: cleanEmail, password }
    });
    persistSession(data.user, data.token);
    return { success: true, user: data.user, token: data.token };
  } catch (error) {
    return {
      success: false,
      error: error?.message || 'Invalid credentials.'
    };
  }
};

export const logoutUser = async () => {
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.auth.signOut();
    } catch {
      // Ignore sign-out transport errors
    }
  }
  clearStoredSession();
  clearWorkspaceCache();
};

export const registerUser = async ({ email, password, fullName, role, currentUser, token }) => {
  const currentRole = String(currentUser?.role || '').toLowerCase();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(fullName || '').trim();
  const cleanRole = String(role || 'worker').trim().toLowerCase();

  if (!currentUser || (currentRole !== 'builder' && currentRole !== 'admin')) {
    return { success: false, error: 'Access denied: Only Builders or Admins can create user accounts.' };
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.functions.invoke('admin-create-user', {
      body: { email: cleanEmail, password, fullName: cleanName, role: cleanRole }
    });

    if (error) {
      let message = error.message || 'Failed to create user account.';
      try {
        if (error.context && typeof error.context.json === 'function') {
          const errJson = await error.context.json();
          if (errJson?.error) message = errJson.error;
        }
      } catch {
        // Keep fallback error message
      }
      return { success: false, error: message };
    }

    if (data?.error) {
      return { success: false, error: data.error };
    }

    return { success: true, user: data?.user };
  }

  try {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      token,
      body: { email: cleanEmail, password, fullName: cleanName, role: cleanRole }
    });
    return { success: true, user: data.user };
  } catch (error) {
    return { success: false, error: error.message || 'Registration failed' };
  }
};

export const listUsers = async (token) => {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('users')
      .select(USER_PUBLIC_COLUMNS)
      .order('created_at', { ascending: true });

    if (error) {
      console.warn('Could not load users from Supabase:', error.message);
      return getLocalStore().users || DEFAULT_INITIAL_STATE.users;
    }

    const mapped = (data || []).map(mapUser).filter(Boolean);
    try {
      const store = getLocalStore();
      store.users = mapped;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore cache error
    }
    return mapped;
  }

  try {
    const data = await apiRequest('/auth/list', { token });
    if (Array.isArray(data)) return data;
  } catch (e) {
    console.warn('Backend /auth/list not available, using local store users:', e.message);
  }
  return getLocalStore().users || [];
};
