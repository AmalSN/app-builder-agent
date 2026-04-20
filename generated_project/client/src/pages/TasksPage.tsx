import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  createTask,
  deleteTask,
  listTasks,
  updateTask,
  type Task,
} from "../api/tasks";
import { ApiException } from "../api/http";
import { useAuth } from "../auth/AuthContext";
import { TaskForm, type TaskFormValues } from "../components/TaskForm";
import { TaskItem } from "../components/TaskItem";

export function TasksPage(): JSX.Element {
  const navigate = useNavigate();
  const { token, user, logout } = useAuth();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const safeToken = token!; // RequireAuth guarantees a token.

  const editInitialValues = useMemo(() => {
    if (!editingTask) return undefined;
    return {
      title: editingTask.title,
      description: editingTask.description ?? "",
    };
  }, [editingTask]);

  function handleUnauthorized() {
    logout();
    navigate("/login", { replace: true });
  }

  function toMessage(e: unknown): string {
    return e instanceof Error ? e.message : "Request failed";
  }

  useEffect(() => {
    let alive = true;

    async function run() {
      setLoading(true);
      setError(null);
      try {
        const res = await listTasks(safeToken);
        if (!alive) return;
        setTasks(res.tasks);
      } catch (e) {
        if (!alive) return;
        if (e instanceof ApiException && e.status === 401) {
          handleUnauthorized();
          return;
        }
        setError(toMessage(e));
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    }

    run();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeToken]);

  async function handleCreate(values: TaskFormValues) {
    setError(null);
    try {
      const res = await createTask(safeToken, {
        title: values.title,
        description: values.description === "" ? null : values.description,
      });
      setTasks((prev) => [res.task, ...prev]);
    } catch (e) {
      if (e instanceof ApiException && e.status === 401) {
        handleUnauthorized();
        return;
      }
      setError(toMessage(e));
    }
  }

  async function handleUpdate(values: TaskFormValues) {
    if (!editingTask) return;

    setError(null);
    try {
      const res = await updateTask(safeToken, editingTask.id, {
        title: values.title,
        description: values.description === "" ? null : values.description,
      });
      setTasks((prev) => prev.map((t) => (t.id === res.task.id ? res.task : t)));
      setEditingTask(null);
    } catch (e) {
      if (e instanceof ApiException && e.status === 401) {
        handleUnauthorized();
        return;
      }
      setError(toMessage(e));
    }
  }

  async function handleToggle(id: string, completed: boolean) {
    setError(null);
    try {
      const res = await updateTask(safeToken, id, { completed });
      setTasks((prev) => prev.map((t) => (t.id === id ? res.task : t)));
    } catch (e) {
      if (e instanceof ApiException && e.status === 401) {
        handleUnauthorized();
        return;
      }
      setError(toMessage(e));
    }
  }

  async function handleDelete(id: string) {
    setError(null);
    try {
      await deleteTask(safeToken, id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      setEditingTask((cur) => (cur?.id === id ? null : cur));
    } catch (e) {
      if (e instanceof ApiException && e.status === 401) {
        handleUnauthorized();
        return;
      }
      setError(toMessage(e));
    }
  }

  return (
    <div style={{ maxWidth: 860, margin: "40px auto", padding: 16 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div>
          <h1 style={{ margin: 0 }}>Tasks</h1>
          <div style={{ opacity: 0.8, fontSize: 14, marginTop: 6 }}>
            Signed in{user?.email ? ` as ${user.email}` : ""}
          </div>
        </div>
        <button
          onClick={() => {
            logout();
            navigate("/login", { replace: true });
          }}
        >
          Logout
        </button>
      </div>

      {error ? (
        <div role="alert" style={{ color: "#b00", marginTop: 12 }}>
          {error}
        </div>
      ) : null}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr",
          gap: 16,
          marginTop: 18,
        }}
      >
        <section
          style={{
            padding: 14,
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: 12,
            background: "rgba(255,255,255,0.02)",
          }}
        >
          <h2 style={{ marginTop: 0 }}>New task</h2>
          <TaskForm submitLabel="Create" onSubmit={handleCreate} />
        </section>

        {editingTask ? (
          <section
            style={{
              padding: 14,
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 12,
              background: "rgba(255,255,255,0.02)",
            }}
          >
            <h2 style={{ marginTop: 0 }}>Edit task</h2>
            <TaskForm
              key={editingTask.id}
              initialValues={editInitialValues}
              submitLabel="Update"
              onSubmit={handleUpdate}
              onCancel={() => setEditingTask(null)}
            />
          </section>
        ) : null}

        <section>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              gap: 12,
              marginBottom: 10,
            }}
          >
            <h2 style={{ margin: 0 }}>Your tasks</h2>
            <div style={{ opacity: 0.8, fontSize: 14 }}>
              {loading ? "Loading..." : `${tasks.length} total`}
            </div>
          </div>

          {loading ? <div>Loading...</div> : null}

          {!loading && tasks.length === 0 ? (
            <div style={{ opacity: 0.8 }}>No tasks yet.</div>
          ) : null}

          <div style={{ display: "grid", gap: 10 }}>
            {tasks.map((t) => (
              <TaskItem
                key={t.id}
                task={t}
                onToggle={handleToggle}
                onEdit={(task) => setEditingTask(task)}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
