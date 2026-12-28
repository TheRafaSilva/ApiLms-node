import { Hono } from "hono";
import { UserController } from "./api/controller/user.controller.ts";
import { db } from "./api/database/database.ts";
import { UserRepository } from "./api/repository/user.repository.ts";
import { AuthMiddleware } from "./middlewares/auth.middlewate.ts";
import type { Context } from "hono/jsx";
import { LmsRepository } from "./api/repository/lms.repository.ts";
import { LmsController } from "./api/controller/lms.controller.ts";
import { serveStatic } from "@hono/node-server/serve-static";
import type { BlankEnv } from "hono/types";

const app = new Hono();
app.get("/sign", serveStatic({ path: "./src/public/index.html" }));
// Opa consegui andré eu não né a IA eu olhei
// algumas respostar da ia do browser mas ela inventou muita coisa,
// Coisa que nem tem no framework
db;
app.use("/auth/session", AuthMiddleware);
app.use("/lms/course", AuthMiddleware);
app.use("/lms/lesson/:slug", AuthMiddleware);
app.use("/lms/lesson/completed/:slug", AuthMiddleware);
app.use("/lms/lessons/:courseSlug", AuthMiddleware);
app.use("/lms/courses", AuthMiddleware);
app.use("/lms/lessons/completed/:courseSlug", AuthMiddleware);
app.use("/auth/reset/password", AuthMiddleware);
app.use("/auth/revoked/session", AuthMiddleware);
app.use("/lms/certificates", AuthMiddleware);

new UserRepository(db);
new LmsRepository(db);
new UserController(app).routes();
new LmsController(app).routes();

export default app;
