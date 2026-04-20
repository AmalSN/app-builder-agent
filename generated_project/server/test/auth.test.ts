import request from "supertest";

import { app, resetDb, TEST_EMAIL, TEST_PASSWORD } from "./helpers";

describe("Auth API", () => {
  beforeEach(async () => {
    await resetDb();
  });

  describe("POST /auth/register", () => {
    it("returns 201 and JSON includes accessToken and user.email", async () => {
      const res = await request(app)
        .post("/auth/register")
        .send({ email: TEST_EMAIL, password: TEST_PASSWORD });

      expect(res.status).toBe(201);
      expect(res.body).toEqual(
        expect.objectContaining({
          accessToken: expect.any(String),
          user: expect.objectContaining({
            email: TEST_EMAIL,
          }),
        })
      );
    });

    it('duplicate register returns 409 with error.code === "EMAIL_TAKEN"', async () => {
      await request(app)
        .post("/auth/register")
        .send({ email: TEST_EMAIL, password: TEST_PASSWORD })
        .expect(201);

      const res = await request(app)
        .post("/auth/register")
        .send({ email: TEST_EMAIL, password: TEST_PASSWORD });

      expect(res.status).toBe(409);
      expect(res.body).toEqual(
        expect.objectContaining({
          error: expect.objectContaining({
            code: "EMAIL_TAKEN",
          }),
        })
      );
    });
  });

  describe("POST /auth/login", () => {
    it("with correct credentials returns 200 and token", async () => {
      await request(app)
        .post("/auth/register")
        .send({ email: TEST_EMAIL, password: TEST_PASSWORD })
        .expect(201);

      const res = await request(app)
        .post("/auth/login")
        .send({ email: TEST_EMAIL, password: TEST_PASSWORD });

      expect(res.status).toBe(200);
      expect(res.body).toEqual(
        expect.objectContaining({
          accessToken: expect.any(String),
          user: expect.objectContaining({
            email: TEST_EMAIL,
          }),
        })
      );
    });

    it('with wrong password returns 401 with error.code === "INVALID_CREDENTIALS"', async () => {
      await request(app)
        .post("/auth/register")
        .send({ email: TEST_EMAIL, password: TEST_PASSWORD })
        .expect(201);

      const res = await request(app)
        .post("/auth/login")
        .send({ email: TEST_EMAIL, password: "wrong-password" });

      expect(res.status).toBe(401);
      expect(res.body).toEqual(
        expect.objectContaining({
          error: expect.objectContaining({
            code: "INVALID_CREDENTIALS",
          }),
        })
      );
    });
  });

  describe("GET /auth/me", () => {
    it("without token returns 401", async () => {
      const res = await request(app).get("/auth/me");

      expect(res.status).toBe(401);
    });

    it("with Authorization: Bearer <token> returns 200 and correct user", async () => {
      const registerRes = await request(app)
        .post("/auth/register")
        .send({ email: TEST_EMAIL, password: TEST_PASSWORD })
        .expect(201);

      const token = registerRes.body.accessToken as string;

      const res = await request(app)
        .get("/auth/me")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body).toEqual(
        expect.objectContaining({
          user: expect.objectContaining({
            email: TEST_EMAIL,
          }),
        })
      );
    });
  });
});
