import { Hono } from "hono";
import { UserController } from "./api/controller/user.controller.ts";
import { db } from "./api/database/database.ts";

const app = new Hono();

db;
new UserController(app).routes();

export default app;
