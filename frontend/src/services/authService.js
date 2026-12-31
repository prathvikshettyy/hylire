import { apiRequest } from './api';
import { DEFAULT_INITIAL_STATE, getLocalStore } from '../utils/localStore';

const MOCK_USERS = DEFAULT_INITIAL_STATE.users;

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

export const loginUser = async (email, password) => {
  try {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password }
    });
    persistSession(data.user, data.token);
    return { success: true, user: data.user, token: data.token };
  } catch (error) {
    console.warn('API connection failed, attempting offline fallback:', error.message);

    const storeUsers = getLocalStore().users || MOCK_USERS;
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const matchedMockUser = storeUsers.find(
      (u) =>
        String(u.email || '').trim().toLowerCase() === normalizedEmail &&
        (password === 'password123' || (u.password && u.password === password))
    );

    if (matchedMockUser) {
      const { password: _, ...safeUser } = matchedMockUser;
      const mockToken = `mock-token-${safeUser.id}-${Date.now()}`;
      persistSession(safeUser, mockToken);
      return { success: true, user: safeUser, token: mockToken };
    }

    return {
      success: false,
      error: 'Invalid credentials. Hint: use password123 with any email like engineer@hylire.com'
    };
  }
};

export const registerUser = async ({ email, password, fullName, role, currentUser, token }) => {
  const currentRole = String(currentUser?.role || '').toLowerCase();
  const cleanEmail = String(email || '').trim();
  const cleanName = String(fullName || '').trim();
  if (!currentUser || (currentRole !== 'builder' && currentRole !== 'admin')) {
    return { success: false, error: 'Access denied: Only Builders can create user accounts.' };
  }

  try {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      token,
      body: { email: cleanEmail, password, fullName: cleanName, role }
    });

    try {
      const rawStore = localStorage.getItem('hylire_db_store');
      if (rawStore) {
        const parsedStore = JSON.parse(rawStore);
        if (Array.isArray(parsedStore.users)) {
          const createdUser = data.user || { id: `u-${Date.now()}`, email, fullName, role };
          if (!parsedStore.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
            parsedStore.users.push(createdUser);
            localStorage.setItem('hylire_db_store', JSON.stringify(parsedStore));
          }
        }
      }
    } catch (e) {
      console.warn('Could not sync created user to localStore:', e);
    }

    return { success: true, user: data.user };
  } catch (error) {
    console.warn('API connection failed or restricted, attempting offline fallback:', error.message);

    if (
      error.message &&
      (error.message.includes('Access denied') || error.message.includes('already exists'))
    ) {
      return { success: false, error: error.message };
    }

    if (currentRole === 'builder' || currentRole === 'admin') {
      try {
        const rawStore = localStorage.getItem('hylire_db_store');
        const store = rawStore ? JSON.parse(rawStore) : { users: [...MOCK_USERS] };
        if (!Array.isArray(store.users)) store.users = [...MOCK_USERS];

        if (store.users.some((u) => String(u.email || '').trim().toLowerCase() === cleanEmail.toLowerCase())) {
          return { success: false, error: 'User with this email already exists.' };
        }

        const newUser = {
          id: `u-${Date.now()}`,
          email: cleanEmail,
          password,
          fullName: cleanName,
          role,
          createdAt: new Date().toISOString()
        };
        store.users.push(newUser);
        localStorage.setItem('hylire_db_store', JSON.stringify(store));
        return {
          success: true,
          user: newUser,
          warning: 'Simulated successfully offline in local store.'
        };
      } catch {
        return { success: false, error: 'Failed to create user in local store.' };
      }
    }

    return { success: false, error: error.message || 'Registration failed' };
  }
};

export const listUsers = async (token) => {
  try {
    const data = await apiRequest('/auth/list', { token });
    if (Array.isArray(data)) return data;
  } catch (e) {
    console.warn('Backend /auth/list not available, using local store users:', e.message);
  }
  return getLocalStore().users || [];
};
