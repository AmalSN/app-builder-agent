import { Router } from "express";

import { prisma } from "../prisma/client";
import { requireAuth } from "../middleware/auth";
import { HttpError } from "../middleware/errorHandler";
import { LoginSchema, RegisterSchema } from "../validators/authSchemas";
import { hashPassword, verifyPassword } from "../utils/password";
import { signAccessToken } from "../utils/jwt";

export const authRouter = Router();

authRouter.post("/auth/register", async (req, res) => {
  const { email, password } = RegisterSchema.parse(req.body);

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new HttpError(409, "EMAIL_TAKEN", "Email is already registered");
  }

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
    },
    select: { id: true, email: true },
  });

  const accessToken = signAccessToken({ sub: user.id, email: user.email });

  res.status(201).json({ user, accessToken });
});

authRouter.post("/auth/login", async (req, res) => {
  const { email, password } = LoginSchema.parse(req.body);

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    throw new HttpError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }

  const ok = await verifyPassword(password, user.passwordHash);

  if (!ok) {
    throw new HttpError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }

  const accessToken = signAccessToken({ sub: user.id, email: user.email });

  res.json({ user: { id: user.id, email: user.email }, accessToken });
});

authRouter.get("/auth/me", requireAuth, async (req, res) => {
  res.json({ user: req.user });
});
