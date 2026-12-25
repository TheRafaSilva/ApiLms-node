import { Hono } from "hono";
import { UserController } from "./api/controller/user.controller.ts";
import { db } from "./api/database/database.ts";
import { UserRepository } from "./api/repository/user.repository.ts";
import { AuthMiddleware } from "./middlewares/auth.middlewate.ts";
import type { Context } from "hono/jsx";

const app = new Hono();

db;
app.use("/auth/session", AuthMiddleware);
new UserRepository(db);
new UserController(app).routes();

export default app;
