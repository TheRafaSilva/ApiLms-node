import type { Hono } from "hono";
import { LmsService } from "../service/lms.service.ts";

export class LmsController {
  app: Hono;
  service = new LmsService();
  constructor(app: Hono) {
    this.app = app;
  }

  routes() {
    this.app.post("/lms/course", this.service.routes.postCourse);
  }
}
