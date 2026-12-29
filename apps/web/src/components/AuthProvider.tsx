"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { API_BASE } from "@/lib/api";

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string | null;
  active_workspace_id: string;
  workspace_name?: string | null;
}

export interface WorkspaceSummary {
  id: string;
  name: string;
  slug: string;
  role: string;
  is_active: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  workspaces: WorkspaceSummary[];
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  switchWorkspace: (workspaceId: string) => Promise<void>;
  createWorkspace: (name: string) => Promise<void>;
}

const TOKEN_KEY = "dayos_access_token";

const AuthContext = createContext<AuthContextValue>({
  user: null,
  token: null,
  workspaces: [],
  isLoading: true,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
  refreshUser: async () => {},
  switchWorkspace: async () => {},
  createWorkspace: async () => {},
});

let memoryToken: string | null = null;
let fetchPatched = false;

function getStoredToken(): string | null {
  if (memoryToken) return memoryToken;
  if (typeof window !== "undefined") {
    const t =
      window.localStorage.getItem(TOKEN_KEY) ||
      window.sessionStorage.getItem(TOKEN_KEY);
    if (t) memoryToken = t;
    return t;
  }
  return null;
}

function setStoredToken(token: string | null) {
  memoryToken = token;
  if (typeof window !== "undefined") {
    if (token) {
      window.localStorage.setItem(TOKEN_KEY, token);
      window.sessionStorage.setItem(TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_KEY);
      window.sessionStorage.removeItem(TOKEN_KEY);
    }
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [workspaces, setWorkspaces] = useState<WorkspaceSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Patch window.fetch once so all dashboard API calls include the Bearer token
  useEffect(() => {
    if (typeof window === "undefined" || fetchPatched) return;
    fetchPatched = true;
    const originalFetch = window.fetch.bind(window);

    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const url =
        typeof input === "string"
          ? input
          : input instanceof URL
          ? input.toString()
          : input.url;

      const activeToken = getStoredToken();
      if (activeToken && url.startsWith(API_BASE)) {
        const headers = new Headers(init?.headers || (input instanceof Request ? input.headers : undefined));
        if (!headers.has("Authorization")) {
          headers.set("Authorization", `Bearer ${activeToken}`);
        }
        const res = await originalFetch(input, { ...init, headers });
        if (res.status === 401 && url.includes("/api/v1/auth/me")) {
          setStoredToken(null);
          setToken(null);
          setUser(null);
        }
        return res;
      }
      return originalFetch(input, init);
    };
  }, []);

  const refreshUser = useCallback(async () => {
    const currentToken = getStoredToken();
    setToken(currentToken);
    if (!currentToken) {
      setUser(null);
      setWorkspaces([]);
      setIsLoading(false);
      return;
    }
    try {
      const [meRes, wsRes] = await Promise.all([
        fetch(`${API_BASE}/api/v1/auth/me`, {
          headers: { Authorization: `Bearer ${currentToken}` },
          cache: "no-store",
        }),
        fetch(`${API_BASE}/api/v1/auth/workspaces`, {
          headers: { Authorization: `Bearer ${currentToken}` },
          cache: "no-store",
        }),
      ]);
      if (meRes.ok) {
        const data: AuthUser = await meRes.json();
        setUser(data);
        if (wsRes.ok) {
          const wsData: WorkspaceSummary[] = await wsRes.json();
          setWorkspaces(Array.isArray(wsData) ? wsData : []);
        }
      } else if (meRes.status === 401) {
        setUser(null);
        setWorkspaces([]);
        setStoredToken(null);
        setToken(null);
      }
    } catch {
      // Transient network error: keep stored token so reload doesn't force re-login
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.detail || "Unable to sign in");
    }
    setStoredToken(data.access_token);
    setToken(data.access_token);
    await refreshUser();
  };

  const register = async (fullName: string, email: string, password: string) => {
    const res = await fetch(`${API_BASE}/api/v1/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name: fullName, email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = Array.isArray(data.detail)
        ? data.detail[0]?.msg || "Invalid registration details"
        : data.detail || "Unable to create account";
      throw new Error(msg);
    }
    setStoredToken(data.access_token);
    setToken(data.access_token);
    await refreshUser();
  };

  const switchWorkspace = async (workspaceId: string) => {
    const activeToken = getStoredToken();
    if (!activeToken) throw new Error("Authentication required");
    const res = await fetch(`${API_BASE}/api/v1/auth/workspaces/${workspaceId}/switch`, {
      method: "POST",
      headers: { Authorization: `Bearer ${activeToken}` },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || "Unable to switch workspace");
    setStoredToken(data.access_token);
    setToken(data.access_token);
    await refreshUser();
    window.location.reload();
  };

  const createWorkspace = async (name: string) => {
    const activeToken = getStoredToken();
    if (!activeToken) throw new Error("Authentication required");
    const res = await fetch(`${API_BASE}/api/v1/auth/workspaces`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${activeToken}`,
      },
      body: JSON.stringify({ name }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || "Unable to create workspace");
    setStoredToken(data.access_token);
    setToken(data.access_token);
    await refreshUser();
    window.location.reload();
  };

  const logout = async () => {
    try {
      await fetch(`${API_BASE}/api/v1/auth/logout`, { method: "POST" });
    } catch {
      /* ignore network errors on sign out */
    }
    setStoredToken(null);
    setToken(null);
    setUser(null);
    setWorkspaces([]);
    router.push("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        workspaces,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
        switchWorkspace,
        createWorkspace,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
