import { Hono } from "hono";
import { UserController } from "./api/controller/user.controller.ts";
import { db } from "./api/database/database.ts";
import { UserRepository } from "./api/repository/user.repository.ts";

const app = new Hono();

db;
new UserRepository(db);
new UserController(app).routes();

export default app;
