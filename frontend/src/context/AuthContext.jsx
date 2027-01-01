import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { apiFetch, setStoredToken } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiFetch("/auth/me");
      setUser(data.user);
      setProfile(data.profile);
    } catch {
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (username, password) => {
    const data = await apiFetch("/auth/login", {
      method: "POST",
      body: { username, password },
    });
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const signup = async (payload) => {
    const data = await apiFetch("/auth/signup", {
      method: "POST",
      body: payload,
    });
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } finally {
      setStoredToken(null);
      setUser(null);
      setProfile(null);
    }
  };

  const applyReward = (reward) => {
    if (!reward) return;
    setUser((prev) => {
      if (!prev) return prev;
      const newXp = reward.xp ?? prev.xp;
      return {
        ...prev,
        xp: newXp,
        streak: reward.streak ?? prev.streak,
        level: Math.floor(newXp / 200) + 1,
        levelProgress: newXp % 200,
        badges: reward.newlyUnlocked?.length
          ? Array.from(new Set([...(prev.badges || []), ...reward.newlyUnlocked]))
          : prev.badges,
      };
    });
  };

  return (
    <AuthContext.Provider
      value={{ user, profile, loading, login, signup, logout, refreshUser, applyReward }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
