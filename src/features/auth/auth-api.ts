import { AuthUser, LoginResponse } from "@/types/auth";

// Mock API data: both accounts use the same demo password.
const MOCK_PASSWORD = "demo123";
const MOCK_USERS: AuthUser[] = [
  {
    id: "1",
    name: "Student Sikdar",
    email: "student@example.com",
    role: "student",
  },
  {
    id: "2",
    name: "Admin Student",
    email: "admin@example.com",
    role: "admin",
  },
];

export async function login(
  email: string,
  password: string,
): Promise<LoginResponse> {
  const user = MOCK_USERS.find(
    (item) => item.email === email.trim().toLowerCase(),
  );

  if (!user || password !== MOCK_PASSWORD) {
    throw new Error("Incorrect email or password.");
  }

  return { ...user, token: `mock-token:${user.id}` };
}

export async function fetchCurrentUser(token: string): Promise<AuthUser> {
  const user = MOCK_USERS.find((item) => `mock-token:${item.id}` === token);
  if (!user) throw new Error("Invalid token.");
  return user;
}
