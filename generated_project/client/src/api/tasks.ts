import { http } from "./http";

export type Task = {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
};

export function listTasks(token: string): Promise<{ tasks: Task[] }> {
  return http<{ tasks: Task[] }>("/tasks", { token });
}

export function createTask(
  token: string,
  input: { title: string; description?: string | null }
): Promise<{ task: Task }> {
  return http<{ task: Task }>("/tasks", {
    method: "POST",
    token,
    body: input,
  });
}

export function updateTask(
  token: string,
  id: string,
  input: { title?: string; description?: string | null; completed?: boolean }
): Promise<{ task: Task }> {
  return http<{ task: Task }>(`/tasks/${id}`,
    {
      method: "PATCH",
      token,
      body: input,
    }
  );
}

export async function deleteTask(token: string, id: string): Promise<void> {
  // http() already handles 204 by returning undefined
  await http<void>(`/tasks/${id}`, {
    method: "DELETE",
    token,
  });
}
