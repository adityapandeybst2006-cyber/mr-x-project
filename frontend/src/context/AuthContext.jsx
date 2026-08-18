import { createContext, useContext, useMemo, useState } from "react";
import api from "../utils/api";

const AuthContext = createContext(null);

const readSession = () => {
  try {
    return JSON.parse(localStorage.getItem("mrx_session")) || null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);

  const saveSession = (data, userType) => {
    const next = { token: data.token, user: data.user || data.ngo, userType };
    localStorage.setItem("mrx_token", next.token);
    localStorage.setItem("mrx_session", JSON.stringify(next));
    setSession(next);
    return next;
  };

  const login = async (values) => saveSession((await api.post("/api/auth/login", values)).data, "user");
  const signup = async (values) => saveSession((await api.post("/api/auth/signup", values)).data, "user");
  const ngoLogin = async (values) => saveSession((await api.post("/api/ngos/ngo/login", values)).data, "ngo");
  const ngoSignup = async (values) => saveSession((await api.post("/api/ngos/ngo/signup", values)).data, "ngo");
  const logout = () => {
    localStorage.removeItem("mrx_token");
    localStorage.removeItem("mrx_session");
    setSession(null);
  };

  const value = useMemo(() => ({ ...session, login, signup, ngoLogin, ngoSignup, logout }), [session]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
