import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../lib/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  useEffect(() => {
    const getMe = async () => {
      try {
        const res = await api.get("/auth/me");

        console.log("ME RESPONSE:", res.data);
        console.log("ME USAGE:", res.data.user?.usage);

        setUser(res.data.user);
      } catch (error) {
        console.log("ME ERROR:", error.response?.data || error);
        setUser(null);
      } finally {
        setIsAuthLoading(false);
      }
    };

    getMe();
  }, []);

  const value = {
    user,
    setUser,
    isAuthLoading,
    isAuthenticated: Boolean(user),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);