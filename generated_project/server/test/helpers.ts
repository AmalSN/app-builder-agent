import request from "supertest";

import { createApp } from "../src/app";
import { prisma } from "../src/prisma/client";

// A dedicated app instance for tests (supertest)
export const app = createApp();

export const TEST_EMAIL = "test@example.com";
export const TEST_PASSWORD = "password123";

/**
 * Reset database state between integration tests.
 *
 * Order matters if foreign keys exist (Task -> User).
 */
export async function resetDb(): Promise<void> {
  await prisma.task.deleteMany();
  await prisma.user.deleteMany();
}

/**
 * Convenience helper to register and obtain an access token.
 * Falls back to login if the user already exists.
 */
export async function registerAndLogin(
  email: string,
  password: string
): Promise<{ accessToken: string; userId: string }> {
  // Try register first
  const regRes = await request(app)
    .post("/auth/register")
    .send({ email, password });

  if (regRes.status === 201) {
    return {
      accessToken: regRes.body.accessToken as string,
      userId: regRes.body.user.id as string,
    };
  }

  // If already registered, login
  const loginRes = await request(app)
    .post("/auth/login")
    .send({ email, password })
    .expect(200);

  return {
    accessToken: loginRes.body.accessToken as string,
    userId: loginRes.body.user.id as string,
  };
}
