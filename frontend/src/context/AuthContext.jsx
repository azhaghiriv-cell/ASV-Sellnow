import { createContext, useContext, useState } from 'react';

const STORAGE_KEY = 'asv_user_session';
const PROFILE_STORAGE_KEY = 'asv_user_profile';
const ADMIN_STORAGE_KEY = 'asv_admin_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const AuthContext = createContext(null);

function loadStored(key, tokenField) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.[tokenField] || Date.now() > parsed.expiresAt) {
      localStorage.removeItem(key);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function loadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return { email: '', savedLocations: [] };
    const parsed = JSON.parse(raw);
    return {
      name: typeof parsed.name === 'string' ? parsed.name : '',
      phone: typeof parsed.phone === 'string' ? parsed.phone : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
      savedLocations: Array.isArray(parsed.savedLocations) ? parsed.savedLocations : [],
    };
  } catch {
    return { email: '', savedLocations: [] };
  }
}

function saveProfile(profile) {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}

function hydrateSession(session) {
  if (!session) return null;
  const profile = loadProfile();
  return {
    ...session,
    name: session.name || profile.name || '',
    phone: session.phone || profile.phone || '',
    email: session.email ?? profile.email ?? '',
    savedLocations: Array.isArray(session.savedLocations)
      ? session.savedLocations
      : profile.savedLocations,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => hydrateSession(loadStored(STORAGE_KEY, 'otpToken')));
  const [admin, setAdmin] = useState(() => loadStored(ADMIN_STORAGE_KEY, 'token'));

  const persistUser = (nextUser) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
    saveProfile({
      name: nextUser.name || '',
      phone: nextUser.phone || '',
      email: nextUser.email || '',
      savedLocations: Array.isArray(nextUser.savedLocations) ? nextUser.savedLocations : [],
    });
    setUser(nextUser);
    return nextUser;
  };

  const login = ({ phone, name = '', otpToken }) => {
    const existingProfile = loadProfile();
    const session = {
      phone,
      name: name || existingProfile.name || '',
      email: existingProfile.email || '',
      savedLocations: existingProfile.savedLocations || [],
      otpToken,
      expiresAt: Date.now() + SESSION_TTL_MS,
    };
    return persistUser(session);
  };

  const updateProfile = (patch) => {
    if (!user) return null;
    const nextUser = {
      ...user,
      ...(patch.name !== undefined ? { name: String(patch.name).trim() } : {}),
      ...(patch.phone !== undefined ? { phone: String(patch.phone).trim() } : {}),
      ...(patch.email !== undefined ? { email: String(patch.email).trim() } : {}),
      ...(patch.savedLocations !== undefined ? { savedLocations: patch.savedLocations } : {}),
    };
    return persistUser(nextUser);
  };

  const saveLocation = (locationInput) => {
    if (!user) return null;
    const existing = Array.isArray(user.savedLocations) ? user.savedLocations : [];
    const locId = locationInput.id || `loc_${Date.now()}`;
    const shouldBeDefault = Boolean(locationInput.isDefault) || existing.length === 0;
    const newLoc = {
      id: locId,
      label: String(locationInput.label || 'Home').trim() || 'Home',
      city: String(locationInput.city || 'Chennai').trim(),
      address: String(locationInput.address || '').trim(),
      pincode: String(locationInput.pincode || '').trim(),
      isDefault: shouldBeDefault,
    };

    const updatedList = existing.some((l) => l.id === locId)
      ? existing.map((l) =>
          l.id === locId ? newLoc : shouldBeDefault ? { ...l, isDefault: false } : l
        )
      : [
          ...existing.map((l) => (shouldBeDefault ? { ...l, isDefault: false } : l)),
          newLoc,
        ];

    return updateProfile({ savedLocations: updatedList });
  };

  const deleteLocation = (locId) => {
    if (!user) return null;
    const existing = Array.isArray(user.savedLocations) ? user.savedLocations : [];
    let updatedList = existing.filter((l) => l.id !== locId);
    if (updatedList.length > 0 && !updatedList.some((l) => l.isDefault)) {
      updatedList = updatedList.map((l, idx) => (idx === 0 ? { ...l, isDefault: true } : l));
    }
    return updateProfile({ savedLocations: updatedList });
  };

  const setDefaultLocation = (locId) => {
    if (!user) return null;
    const existing = Array.isArray(user.savedLocations) ? user.savedLocations : [];
    const updatedList = existing.map((l) => ({ ...l, isDefault: l.id === locId }));
    return updateProfile({ savedLocations: updatedList });
  };

  const savedLocations = Array.isArray(user?.savedLocations) ? user.savedLocations : [];
  const defaultLocation =
    savedLocations.find((l) => l.isDefault) || savedLocations[0] || null;

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  const adminLogin = ({ username, token }) => {
    const session = {
      username,
      token,
      expiresAt: Date.now() + SESSION_TTL_MS,
    };
    localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(session));
    setAdmin(session);
    return session;
  };

  const adminLogout = () => {
    localStorage.removeItem(ADMIN_STORAGE_KEY);
    setAdmin(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        logout,
        updateProfile,
        savedLocations,
        defaultLocation,
        saveLocation,
        deleteLocation,
        setDefaultLocation,
        admin,
        isAdminAuthenticated: Boolean(admin),
        adminLogin,
        adminLogout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
