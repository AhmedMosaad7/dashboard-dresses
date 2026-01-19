"use client";

import { useState, useEffect, useCallback } from "react";
import { getAuthUser, getAuthToken, isAuthenticated, logout } from "@/lib/utils/auth";
import type { AuthUser } from "@/lib/utils/auth";

interface Session {
  user: AuthUser | null;
  status: "authenticated" | "unauthenticated" | "loading";
}

function getInitialSession(): Session {
  if (typeof window === 'undefined') {
    return { user: null, status: "loading" };
  }
  
  const token = getAuthToken();
  const user = getAuthUser();

  if (token && user && isAuthenticated()) {
    return {
      user,
      status: "authenticated",
    };
  }
  return {
    user: null,
    status: "unauthenticated",
  };
}

export function useSession() {
  // Use lazy initialization to avoid calling setState in useEffect
  const [session, setSession] = useState<Session>(() => getInitialSession());

  // Check authentication status
  const checkAuth = useCallback(() => {
    const token = getAuthToken();
    const user = getAuthUser();

    setSession((prevSession) => {
      // Only update if the user ID actually changed
      const newStatus = token && user && isAuthenticated() ? "authenticated" : "unauthenticated";
      const newUser = token && user && isAuthenticated() ? user : null;
      
      // If nothing changed, return previous state to prevent re-renders
      if (
        prevSession.status === newStatus &&
        prevSession.user?._id === newUser?._id
      ) {
        return prevSession;
      }

      return {
        user: newUser,
        status: newStatus,
      };
    });
  }, []);

  useEffect(() => {
    // Listen for storage changes (for logout/login from other tabs)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "auth_token" || e.key === "user") {
        checkAuth();
      }
    };

    window.addEventListener("storage", handleStorageChange);

    // Poll for token changes (in case of logout) - reduced frequency to prevent excessive updates
    const interval = setInterval(checkAuth, 5000); // Check every 5 seconds instead of 1

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      clearInterval(interval);
    };
  }, [checkAuth]);

  return {
    data: session.status === "authenticated" ? { user: session.user } : null,
    status: session.status,
    update: async (user?: AuthUser) => {
      if (user) {
        setSession({
          user,
          status: "authenticated",
        });
      } else {
        checkAuth();
      }
    },
  };
}

// Export signOut function compatible with NextAuth
export function signOut(_options?: { callbackUrl?: string }) {
  logout();
  // callbackUrl is handled by logout() function which redirects to /login
}
