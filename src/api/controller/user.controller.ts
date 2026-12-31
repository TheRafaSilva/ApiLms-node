import { Hono } from "hono";
import { UserService } from "../service/user.service.ts";
import { AuthMiddleware } from "../../middlewares/auth.middlewate.ts";
import { bodyLimit } from "hono/body-limit";
export class UserController {
  app: Hono;
  service = new UserService();
  constructor(app: Hono) {
    this.app = app;
  }

  routes() {
    this.app.post(
      "/auth/user",
      this.service.routes.postUser,
      bodyLimit({
        maxSize: 100 * 1024,
        onError: (c) => {
          return c.json({ message: "Excedeu o tamanho do corpo" });
        },
      }),
    );
    this.app.post(
      "/auth/login",
      this.service.routes.postLogin,
      bodyLimit({
        maxSize: 100 * 1024,
        onError: (c) => {
          return c.json({ message: "Excedeu o tamanho do corpo" });
        },
      }),
    );
    this.app.get(
      "/auth/session",
      this.service.routes.getLogin,
      bodyLimit({
        maxSize: 100 * 1024,
        onError: (c) => {
          return c.json({ message: "Excedeu o tamanho do corpo" });
        },
      }),
    );
    this.app.post(
      "/auth/reset/password",
      this.service.routes.postResetPassword,
      bodyLimit({
        maxSize: 100 * 1024,
        onError: (c) => {
          return c.json({ message: "Excedeu o tamanho do corpo" });
        },
      }),
    );
    this.app.post(
      "/auth/revoked/session",
      this.service.routes.postRevokedSession,
      bodyLimit({
        maxSize: 100 * 1024,
        onError: (c) => {
          return c.json({ message: "Excedeu o tamanho do corpo" });
        },
      }),
    );
    this.app.post(
      "/auth/send/email",
      this.service.routes.postSendEmail,
      bodyLimit({
        maxSize: 100 * 1024,
        onError: (c) => {
          return c.json({ message: "Excedeu o tamanho do corpo" });
        },
      }),
    );
    this.app.post(
      "/auth/forgot/password",
      this.service.routes.postForgotPassword,
      bodyLimit({
        maxSize: 100 * 1024,
        onError: (c) => {
          return c.json({ message: "Excedeu o tamanho do corpo" });
        },
      }),
    );
  }
  middlewares() {
    this.app.use("/auth/session", AuthMiddleware);
    this.app.use("/auth/revoked/session", AuthMiddleware);
    this.app.use("/auth/reset/password", AuthMiddleware);
  }
}
