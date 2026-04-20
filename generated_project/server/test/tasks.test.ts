import request from "supertest";

import { app, registerAndLogin, resetDb } from "./helpers";

describe("Tasks API", () => {
  beforeEach(async () => {
    await resetDb();
  });

  it("POST /tasks with A token creates task; response task.userId === A", async () => {
    const userA = await registerAndLogin("a@example.com", "password123");
    await registerAndLogin("b@example.com", "password123");

    const res = await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${userA.accessToken}`)
      .send({ title: "Task A1", description: "desc" });

    expect(res.status).toBe(201);
    expect(res.body).toEqual(
      expect.objectContaining({
        task: expect.objectContaining({
          id: expect.any(String),
          title: "Task A1",
          description: "desc",
          completed: false,
          userId: userA.userId,
        }),
      })
    );
  });

  it("GET /tasks returns only A tasks", async () => {
    const userA = await registerAndLogin("a@example.com", "password123");
    const userB = await registerAndLogin("b@example.com", "password123");

    await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${userA.accessToken}`)
      .send({ title: "A1" })
      .expect(201);

    await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${userA.accessToken}`)
      .send({ title: "A2" })
      .expect(201);

    await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${userB.accessToken}`)
      .send({ title: "B1" })
      .expect(201);

    const res = await request(app)
      .get("/tasks")
      .set("Authorization", `Bearer ${userA.accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(
      expect.objectContaining({
        tasks: expect.any(Array),
      })
    );

    const titles = (res.body.tasks as Array<{ title: string }>).map((t) => t.title);
    expect(titles).toEqual(expect.arrayContaining(["A1", "A2"]));
    expect(titles).not.toEqual(expect.arrayContaining(["B1"]));

    // Ensure ownership is correct for all returned tasks
    for (const task of res.body.tasks as Array<{ userId: string }>) {
      expect(task.userId).toBe(userA.userId);
    }
  });

  it("PATCH /tasks/:id updates fields for owner (title/description/completed)", async () => {
    const userA = await registerAndLogin("a@example.com", "password123");
    await registerAndLogin("b@example.com", "password123");

    const createRes = await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${userA.accessToken}`)
      .send({ title: "Old", description: "Old desc" })
      .expect(201);

    const taskId = createRes.body.task.id as string;

    const patchRes = await request(app)
      .patch(`/tasks/${taskId}`)
      .set("Authorization", `Bearer ${userA.accessToken}`)
      .send({ title: "New", description: "New desc", completed: true });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body).toEqual(
      expect.objectContaining({
        task: expect.objectContaining({
          id: taskId,
          title: "New",
          description: "New desc",
          completed: true,
          userId: userA.userId,
        }),
      })
    );
  });

  it("A cannot PATCH B's task: expect 404 TASK_NOT_FOUND", async () => {
    const userA = await registerAndLogin("a@example.com", "password123");
    const userB = await registerAndLogin("b@example.com", "password123");

    const createB = await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${userB.accessToken}`)
      .send({ title: "B task" })
      .expect(201);

    const taskId = createB.body.task.id as string;

    const res = await request(app)
      .patch(`/tasks/${taskId}`)
      .set("Authorization", `Bearer ${userA.accessToken}`)
      .send({ title: "Hacked" });

    expect(res.status).toBe(404);
    expect(res.body).toEqual(
      expect.objectContaining({
        error: expect.objectContaining({
          code: "TASK_NOT_FOUND",
        }),
      })
    );
  });

  it("A cannot DELETE B's task: expect 404 TASK_NOT_FOUND", async () => {
    const userA = await registerAndLogin("a@example.com", "password123");
    const userB = await registerAndLogin("b@example.com", "password123");

    const createB = await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${userB.accessToken}`)
      .send({ title: "B task" })
      .expect(201);

    const taskId = createB.body.task.id as string;

    const res = await request(app)
      .delete(`/tasks/${taskId}`)
      .set("Authorization", `Bearer ${userA.accessToken}`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual(
      expect.objectContaining({
        error: expect.objectContaining({
          code: "TASK_NOT_FOUND",
        }),
      })
    );
  });

  it("DELETE /tasks/:id returns 204 and subsequent list does not include it", async () => {
    const userA = await registerAndLogin("a@example.com", "password123");
    await registerAndLogin("b@example.com", "password123");

    const createRes = await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${userA.accessToken}`)
      .send({ title: "To delete" })
      .expect(201);

    const taskId = createRes.body.task.id as string;

    await request(app)
      .delete(`/tasks/${taskId}`)
      .set("Authorization", `Bearer ${userA.accessToken}`)
      .expect(204);

    const listRes = await request(app)
      .get("/tasks")
      .set("Authorization", `Bearer ${userA.accessToken}`)
      .expect(200);

    const ids = (listRes.body.tasks as Array<{ id: string }>).map((t) => t.id);
    expect(ids).not.toContain(taskId);
  });
});
