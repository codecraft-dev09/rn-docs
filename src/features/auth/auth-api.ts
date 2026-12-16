import { api } from "@/lib/api";
import { AuthUser, LoginResponse } from "@/types/auth";

// Set EXPO_PUBLIC_API_URL to use a real backend (https://docs.expo.dev/guides/environment-variables/).
// Without it, the mock users below are used so the app runs standalone.
const API_URL = process.env.EXPO_PUBLIC_API_URL;

const MOCK_PASSWORD = "demo123";
const MOCK_USERS: AuthUser[] = [
  {
    id: "1",
    name: "Student Sikdar",
    email: "student@example.com",
    role: "student",
  },
  { id: "2", name: "Admin Student", email: "admin@example.com", role: "admin" },
];

export async function login(
  email: string,
  password: string,
): Promise<LoginResponse> {
  if (API_URL) {
    const { data } = await api.post<LoginResponse>("/auth/login", {
      email,
      password,
    });
    return data;
  }

  const user = MOCK_USERS.find((u) => u.email === email.trim().toLowerCase());
  if (!user || password !== MOCK_PASSWORD) {
    throw new Error("Incorrect email or password!");
  }
  return { ...user, token: `mock-token:${user.id}` };
}

export async function fetchCurrentUser(token: string): Promise<AuthUser> {
  if (API_URL) {
    const { data } = await api.get<AuthUser>("/auth/me");
    return data;
  }

  const user = MOCK_USERS.find((u) => `mock-token:${u.id}` === token);
  if (!user) throw new Error("Invalid token!");
  return user;
}
