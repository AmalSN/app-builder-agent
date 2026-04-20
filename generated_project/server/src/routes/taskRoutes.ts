import { Router } from "express";

import { prisma } from "../prisma/client";
import { requireAuth } from "../middleware/auth";
import { HttpError } from "../middleware/errorHandler";
import { TaskCreateSchema, TaskUpdateSchema } from "../validators/taskSchemas";

export const taskRouter = Router();

taskRouter.use(requireAuth);

// List tasks for the authenticated user
taskRouter.get("/tasks", async (req, res) => {
  const userId = req.user!.id;

  const tasks = await prisma.task.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  res.json({ tasks });
});

// Create task
taskRouter.post("/tasks", async (req, res) => {
  const userId = req.user!.id;
  const { title, description } = TaskCreateSchema.parse(req.body);

  const task = await prisma.task.create({
    data: {
      userId,
      title,
      description: description ?? null,
    },
  });

  res.status(201).json({ task });
});

// Update task (must belong to authenticated user)
taskRouter.patch("/tasks/:id", async (req, res) => {
  const userId = req.user!.id;
  const id = req.params.id;

  const data = TaskUpdateSchema.parse(req.body);

  const updated = await prisma.task.updateMany({
    where: { id, userId },
    data,
  });

  if (updated.count === 0) {
    throw new HttpError(404, "TASK_NOT_FOUND", "Task not found");
  }

  const task = await prisma.task.findUnique({ where: { id } });

  // Should exist since updateMany succeeded, but guard for safety.
  if (!task || task.userId !== userId) {
    throw new HttpError(404, "TASK_NOT_FOUND", "Task not found");
  }

  res.json({ task });
});

// Delete task (must belong to authenticated user)
taskRouter.delete("/tasks/:id", async (req, res) => {
  const userId = req.user!.id;
  const id = req.params.id;

  const deleted = await prisma.task.deleteMany({
    where: { id, userId },
  });

  if (deleted.count === 0) {
    throw new HttpError(404, "TASK_NOT_FOUND", "Task not found");
  }

  res.status(204).send();
});
