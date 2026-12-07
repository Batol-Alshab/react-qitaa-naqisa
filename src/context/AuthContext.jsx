
import { useCallback, useEffect, useState } from "react";
import AuthContext from "./AuthContextValue";
import { logout as logoutFromApi } from "../services/auth.service";
import {
  clearDemoSession,
  getDemoSession,
  saveDemoSession,
} from "../services/demoAuth.service";
import { getCurrentUser } from "../services/users.service";
import { getAccessToken } from "../services/authToken";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getDemoSession()?.user ?? null);
  const [isLoading, setIsLoading] = useState(
    () => !getDemoSession() && Boolean(getAccessToken()),
  );
  const [authError, setAuthError] = useState(null);

  const restoreSession = useCallback(async () => {
    const demoSession = getDemoSession();
    if (demoSession) {
      setUser(demoSession.user);
      setAuthError(null);
      setIsLoading(false);
      return demoSession.user;
    }

    if (!getAccessToken()) {
      setUser(null);
      setAuthError(null);
      setIsLoading(false);
      return null;
    }

    setIsLoading(true);
    setAuthError(null);
    try {
      const currentUser = await getCurrentUser();
      if (!currentUser || typeof currentUser.role !== "string") {
        throw new Error("The current-user response is invalid.");
      }
      setUser(currentUser);
      return currentUser;
    } catch (error) {
      setUser(null);
      setAuthError(error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!getDemoSession() && getAccessToken()) {
      restoreSession();
    }
  }, [restoreSession]);

  const login = (userData) => {
    clearDemoSession();
    setAuthError(null);
    setUser(userData);
  };

  const loginDemo = (userData) => {
    const session = saveDemoSession(userData);
    logoutFromApi();
    setAuthError(null);
    setIsLoading(false);
    setUser(session.user);
  };

  const logout = () => {
    clearDemoSession();
    setUser(null);
    setAuthError(null);
    logoutFromApi();
  };

  const isAuthenticated = Boolean(user);

  const value = {
    user,
    isAuthenticated,
    isDemoSession: Boolean(user?.isDemo),
    isLoading,
    authError,
    login,
    loginDemo,
    logout,
    restoreSession,
    setIsLoading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
