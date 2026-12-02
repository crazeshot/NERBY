import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  fetchCurrentAccount,
  loginAccount,
  logoutAccount,
  registerAccount,
  registerSessionExpiredHandler,
  updateCurrentAccount,
} from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await fetchCurrentAccount();
      setUser(data.user || null);
      return data.user || null;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;

    registerSessionExpiredHandler(() => {
      if (active) {
        setUser(null);
      }
    });

    async function initSession() {
      try {
        const data = await fetchCurrentAccount();
        if (active) {
          setUser(data.user || null);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    initSession();

    return () => {
      active = false;
      registerSessionExpiredHandler(null);
    };
  }, []);

  const login = async (credentials) => {
    const data = await loginAccount(credentials);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await registerAccount(payload);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await logoutAccount();
    } finally {
      setUser(null);
    }
  };

  const updateProfile = async (payload) => {
    const data = await updateCurrentAccount(payload);
    setUser(data.user);
    return data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        register,
        logout,
        refreshUser,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
