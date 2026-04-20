import { http } from "./http";

export type User = { id: string; email: string };

type AuthResponse = { user: User; accessToken: string };

export function register(email: string, password: string): Promise<AuthResponse> {
  return http<AuthResponse>("/auth/register", {
    method: "POST",
    body: { email, password },
  });
}

export function login(email: string, password: string): Promise<AuthResponse> {
  return http<AuthResponse>("/auth/login", {
    method: "POST",
    body: { email, password },
  });
}

export function me(token: string): Promise<{ user: User }> {
  return http<{ user: User }>("/auth/me", {
    token,
  });
}
