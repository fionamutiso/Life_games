import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { apiFetch } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("lifeRpgToken") || "");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function hydrate() {
      try {
        if (!token) {
          if (active) {
            setUser(null);
            setLoading(false);
          }
          return;
        }
        const res = await apiFetch("/api/auth/me", { token });
        if (!active) return;
        setUser(res.user);
      } catch {
        localStorage.removeItem("lifeRpgToken");
        if (active) {
          setToken("");
          setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    hydrate();
    return () => {
      active = false;
    };
  }, [token]);

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      setToken: (t) => {
        setToken(t);
        if (t) localStorage.setItem("lifeRpgToken", t);
        else localStorage.removeItem("lifeRpgToken");
      },
      setUser,
      logout: () => {
        localStorage.removeItem("lifeRpgToken");
        setToken("");
        setUser(null);
      },
    }),
    [token, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

export function RequireAuth({ children }) {
  const { token, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="p-8 text-center text-sm opacity-70">Summoning your save file…</div>;
  if (!token) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}

export async function authRegister({ email, username, password, timezoneOffsetMinutes }) {
  return apiFetch("/api/auth/register", {
    method: "POST",
    body: { email, username, password, timezoneOffsetMinutes },
  });
}

export async function authLogin({ email, password, timezoneOffsetMinutes }) {
  return apiFetch("/api/auth/login", {
    method: "POST",
    body: { email, password, timezoneOffsetMinutes },
  });
}

