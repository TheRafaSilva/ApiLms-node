import { Hono } from "hono";
import { UserService } from "../service/user.service.ts";
export class UserController {
  app: Hono;
  service = new UserService();
  constructor(app: Hono) {
    this.app = app;
  }

  routes() {
    this.app.get("/auth", this.service.routes.getTest);
  }
}
