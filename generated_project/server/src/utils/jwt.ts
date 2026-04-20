import jwt from "jsonwebtoken";
import { env } from "../config/env";

export type AccessTokenPayload = {
  sub: string;
  email: string;
};

export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: "1h" });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  // jwt.verify throws on invalid/expired token
  const decoded = jwt.verify(token, env.JWT_SECRET);

  if (typeof decoded !== "object" || decoded === null) {
    throw new Error("Invalid access token payload");
  }

  const { sub, email } = decoded as Record<string, unknown>;

  if (typeof sub !== "string" || typeof email !== "string") {
    throw new Error("Invalid access token payload");
  }

  return { sub, email };
}
