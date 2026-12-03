import { createContext, useEffect, useState } from "react";
import { authService } from "../services/authService.js";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize user from localStorage
    const storedUser = authService.getCurrentUserFromStorage();
    const token = authService.getToken();

    if (storedUser && token) {
      // Optionally verify by fetching profile
      authService
        .getProfile()
        .then((fetchedUser) => {
          setUser(fetchedUser);
        })
        .catch(() => {
          // Token invalid or network issue
          authService.logout();
          setUser(null);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setUser(null);
      setLoading(false);
    }
  }, []);

  const login = async (credentials) => {
    const { user, token } = await authService.login(credentials);
    setUser(user);
    return { user, token };
  };

  const register = async (data) => {
    const { user, token } = await authService.register(data);
    setUser(user);
    return { user, token };
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
