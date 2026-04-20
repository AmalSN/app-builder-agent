import type { NextFunction, Request, Response } from "express";

import { HttpError } from "./errorHandler";
import { verifyAccessToken } from "../utils/jwt";

declare global {
  namespace Express {
    interface Request {
      user?: { id: string; email: string };
    }
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.header("authorization") ?? req.header("Authorization");

  if (!authHeader) {
    throw new HttpError(401, "UNAUTHORIZED", "Missing Authorization header");
  }

  const [scheme, token] = authHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    throw new HttpError(401, "UNAUTHORIZED", "Invalid Authorization header format");
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub, email: payload.email };
    next();
  } catch (err) {
    throw new HttpError(401, "UNAUTHORIZED", "Invalid or expired access token", err);
  }
}
