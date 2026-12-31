import { Hono } from "hono";
import { UserController } from "./api/controller/user.controller.ts";
import { db } from "./api/database/database.ts";
import { UserRepository } from "./api/repository/user.repository.ts";
import { AuthMiddleware } from "./middlewares/auth.middlewate.ts";
import { LmsRepository } from "./api/repository/lms.repository.ts";
import { LmsController } from "./api/controller/lms.controller.ts";
import { serveStatic } from "@hono/node-server/serve-static";
import { UtilsMiddlewaresGlobal } from "./api/utilsMiddlewares/util.middlewares.ts";
import { UploadController } from "./api/controller/upload.controller.ts";

const app = new Hono();
app.get("/sign", serveStatic({ path: "./src/public/index.html" }));
// Opa consegui andré eu não né a IA eu olhei
// algumas respostar da ia do browser mas ela inventou muita coisa,
// Coisa que nem tem no framework
db;

new UtilsMiddlewaresGlobal(app).middlewaresGlobals();
new LmsController(app).middlewares();
new UserController(app).middlewares();
new UserRepository(db);
new LmsRepository(db);
new UploadController(app).routes();
new UserController(app).routes();
new LmsController(app).routes();

export default app;
