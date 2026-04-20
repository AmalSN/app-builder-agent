import React, { useMemo, useState } from "react";
import { z } from "zod";

export type TaskFormValues = { title: string; description: string };

export type TaskFormProps = {
  initialValues?: Partial<TaskFormValues>;
  submitLabel: string;
  onSubmit(values: TaskFormValues): Promise<void> | void;
  onCancel?(): void;
};

export const TaskFormSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
});

type FieldErrors = Partial<Record<keyof TaskFormValues, string>>;

function normalizeInitialValues(
  initialValues?: Partial<TaskFormValues>
): TaskFormValues {
  return {
    title: initialValues?.title ?? "",
    description: initialValues?.description ?? "",
  };
}

export function TaskForm(props: TaskFormProps): JSX.Element {
  const { initialValues, submitLabel, onSubmit, onCancel } = props;

  const initial = useMemo(
    () => normalizeInitialValues(initialValues),
    // Only derive at mount/when object identity changes; parent can key remount if needed.
    [initialValues]
  );

  const [title, setTitle] = useState<string>(initial.title);
  const [description, setDescription] = useState<string>(initial.description);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState<boolean>(false);

  function validate(values: TaskFormValues): {
    ok: boolean;
    errors: FieldErrors;
  } {
    const parsed = TaskFormSchema.safeParse({
      title: values.title,
      description: values.description === "" ? undefined : values.description,
    });

    if (parsed.success) return { ok: true, errors: {} };

    const next: FieldErrors = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (field === "title" || field === "description") {
        next[field] = issue.message;
      }
    }
    return { ok: false, errors: next };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const values: TaskFormValues = { title, description };
    const res = validate(values);
    setErrors(res.errors);
    if (!res.ok) return;

    try {
      setSubmitting(true);
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
      <div style={{ display: "grid", gap: 6 }}>
        <label htmlFor="task-title">Title</label>
        <input
          id="task-title"
          name="title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
          }}
          maxLength={200}
          autoComplete="off"
          aria-invalid={errors.title ? "true" : "false"}
          aria-describedby={errors.title ? "task-title-error" : undefined}
        />
        {errors.title ? (
          <div id="task-title-error" role="alert" style={{ color: "#b00" }}>
            {errors.title}
          </div>
        ) : null}
      </div>

      <div style={{ display: "grid", gap: 6 }}>
        <label htmlFor="task-description">Description</label>
        <textarea
          id="task-description"
          name="description"
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (errors.description)
              setErrors((prev) => ({ ...prev, description: undefined }));
          }}
          maxLength={2000}
          rows={5}
          aria-invalid={errors.description ? "true" : "false"}
          aria-describedby={errors.description ? "task-description-error" : undefined}
        />
        {errors.description ? (
          <div
            id="task-description-error"
            role="alert"
            style={{ color: "#b00" }}
          >
            {errors.description}
          </div>
        ) : null}
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : submitLabel}
        </button>
        {onCancel ? (
          <button
            type="button"
            onClick={() => onCancel()}
            disabled={submitting}
          >
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}
