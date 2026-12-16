import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useState,
} from "react";

import { fetchCurrentUser, login } from "@/features/auth/auth-api";
import {
  getStorageItem,
  removeStorageItem,
  setStorageItem,
  TOKEN_KEY,
} from "@/lib/storage";
import { AuthContextValue, AuthUser } from "@/types/auth";

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}

// Only student accounts are allowed into the app.
function assertStudent(user: AuthUser) {
  if (user.role !== "student") {
    throw new Error("Access denied. Only students can use this app.");
  }
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore the stored token and validate it when the app starts.
  useEffect(() => {
    async function restoreSession() {
      try {
        const token = await getStorageItem(TOKEN_KEY);
        if (token) {
          const savedUser = await fetchCurrentUser(token);
          assertStudent(savedUser);
          setUser(savedUser);
        }
      } catch {
        await removeStorageItem(TOKEN_KEY);
      } finally {
        setIsLoading(false);
      }
    }

    void restoreSession();
  }, []);

  async function signIn(email: string, password: string) {
    const { token, ...profile } = await login(email, password);
    assertStudent(profile);
    await setStorageItem(TOKEN_KEY, token);
    setUser(profile);
  }

  async function signOut() {
    await removeStorageItem(TOKEN_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, isLoading, signIn, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}
