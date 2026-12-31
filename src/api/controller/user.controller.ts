import { Hono } from "hono";
import { UserService } from "../service/user.service.ts";
import { AuthMiddleware } from "../../middlewares/auth.middlewate.ts";
export class UserController {
  app: Hono;
  service = new UserService();
  constructor(app: Hono) {
    this.app = app;
  }

  routes() {
    this.app.post("/auth/user", this.service.routes.postUser);
    this.app.post("/auth/login", this.service.routes.postLogin);
    this.app.get("/auth/session", this.service.routes.getLogin);
    this.app.post(
      "/auth/reset/password",
      this.service.routes.postResetPassword,
    );
    this.app.post(
      "/auth/revoked/session",
      this.service.routes.postRevokedSession,
    );
    this.app.post("/auth/send/email", this.service.routes.postSendEmail);
    this.app.post(
      "/auth/forgot/password",
      this.service.routes.postForgotPassword,
    );
  }
  middlewares() {
    this.app.use("/auth/session", AuthMiddleware);
    this.app.use("/auth/revoked/session", AuthMiddleware);
    this.app.use("/auth/reset/password", AuthMiddleware);
  }
}
