import express, { type Express } from "express";
import cors from "cors";

import { authRouter } from "./routes/authRoutes";
import { taskRouter } from "./routes/taskRoutes";
import { errorHandler } from "./middleware/errorHandler";

export function createApp(): Express {
  const app = express();

  app.use(cors({ origin: true, credentials: false }));
  app.use(express.json());

  // Health
  app.get("/health", (_req, res) => {
    res.json({ ok: true });
  });

  // Routes (mounted under /api)
  app.use("/api", authRouter);
  app.use("/api", taskRouter);

  // 404
  app.use((_req, res) => {
    res.status(404).json({
      error: {
        code: "NOT_FOUND",
        message: "Route not found",
      },
    });
  });

  // Error handler (must be last)
  app.use(errorHandler);

  return app;
}

export const app = createApp();
