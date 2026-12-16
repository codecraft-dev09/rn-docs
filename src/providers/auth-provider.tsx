// Pattern from https://docs.expo.dev/router/advanced/authentication/
import {
  createContext,
  PropsWithChildren,
  use,
  useEffect,
  useState,
} from "react";

import { fetchCurrentUser, login } from "@/features/auth/auth-api";
import { setUnauthorizedHandler } from "@/lib/api";
import {
  getStorageItem,
  removeStorageItem,
  setStorageItem,
  TOKEN_KEY,
} from "@/lib/storage";
import { AuthContextValue, AuthUser } from "@/types/auth";

// Authorization: only students may use this app.
function assertStudent(user: AuthUser) {
  if (user.role !== "student") {
    throw new Error("Access denied! Only Student can use this app.");
  }
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const value = use(AuthContext);
  if (!value) throw new Error("useAuth must be used within <AuthProvider>");
  return value;
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Sign out automatically when the API rejects the token (401).
  useEffect(() => {
    setUnauthorizedHandler(() => void signOut());
    return () => setUnauthorizedHandler(null);
  });

  // Restore the session from the stored token on app start.
  useEffect(() => {
    (async () => {
      try {
        const token = await getStorageItem(TOKEN_KEY);
        if (token) {
          const me = await fetchCurrentUser(token);
          assertStudent(me);
          setUser(me);
        }
      } catch {
        await removeStorageItem(TOKEN_KEY); // invalid, expired or unauthorized token
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { token, ...profile } = await login(email, password);

    assertStudent(profile);
    await setStorageItem(TOKEN_KEY, token);
    setUser(profile);
  };

  const signOut = async () => {
    await removeStorageItem(TOKEN_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, isLoading, signIn, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}
