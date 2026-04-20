import React from "react";

import type { Task } from "../api/tasks";

export type TaskItemProps = {
  task: Task;
  onToggle(id: string, completed: boolean): void;
  onEdit(task: Task): void;
  onDelete(id: string): void;
};

export function TaskItem({
  task,
  onToggle,
  onEdit,
  onDelete,
}: TaskItemProps): JSX.Element {
  return (
    <div
      style={{
        display: "flex",
        gap: 12,
        alignItems: "flex-start",
        padding: "10px 12px",
        border: "1px solid rgba(255,255,255,0.12)",
        borderRadius: 10,
        background: "rgba(255,255,255,0.03)",
      }}
    >
      <input
        type="checkbox"
        checked={task.completed}
        onChange={(e) => onToggle(task.id, e.target.checked)}
        aria-label={task.completed ? "Mark as incomplete" : "Mark as complete"}
        style={{ marginTop: 2 }}
      />

      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontWeight: 600,
            textDecoration: task.completed ? "line-through" : "none",
            opacity: task.completed ? 0.7 : 1,
            wordBreak: "break-word",
          }}
        >
          {task.title}
        </div>
        {task.description ? (
          <div
            style={{
              marginTop: 4,
              opacity: 0.85,
              fontSize: 14,
              lineHeight: 1.35,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {task.description}
          </div>
        ) : null}
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <button type="button" onClick={() => onEdit(task)}>
          Edit
        </button>
        <button type="button" onClick={() => onDelete(task.id)}>
          Delete
        </button>
      </div>
    </div>
  );
}
