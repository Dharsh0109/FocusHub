import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../services/api';
import { connectSocket, disconnectSocket } from '../socket';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('fh_token');
    if (!token) { 
      setLoading(false); 
      return; 
    }
    try {
      const data = await authApi.me();
      setUser(data);
      connectSocket(token);
    } catch (err) {
      console.error('Failed to load user:', err);
      localStorage.removeItem('fh_token');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadUser(); }, [loadUser]);

  const login = async (credentials) => {
    const { token, user } = await authApi.login(credentials);
    localStorage.setItem('fh_token', token);
    setUser(user);
    connectSocket(token);
    return user;
  };

  const googleLogin = async (accessToken, userInfo = {}) => {
    const res = await authApi.googleAuth({ accessToken, ...userInfo });
    if (res.needsOnboarding) return res;
    const { token, user } = res;
    localStorage.setItem('fh_token', token);
    setUser(user);
    connectSocket(token);
    return user;
  };

  const register = async (data) => {
    const { token, user } = await authApi.register(data);
    localStorage.setItem('fh_token', token);
    setUser(user);
    connectSocket(token);
    return user;
  };

  const logout = () => {
    localStorage.removeItem('fh_token');
    setUser(null);
    disconnectSocket();
  };

  const updateUser = (updates) => setUser((prev) => ({ ...prev, ...updates }));

  return (
    <AuthContext.Provider value={{ user, loading, login, googleLogin, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
