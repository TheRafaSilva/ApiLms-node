import type { Hono } from "hono";
import { LmsService } from "../service/lms.service.ts";
import { AuthMiddleware } from "../../middlewares/auth.middlewate.ts";
import { bodyLimit } from "hono/body-limit";

export class LmsController {
  app: Hono;
  service = new LmsService();
  constructor(app: Hono) {
    this.app = app;
  }

  routes() {
    this.app.post(
      "/lms/course",
      this.service.routes.postCourse,
      bodyLimit({
        maxSize: 100 * 1024,
        onError: (c) => {
          return c.json({ message: "Excedeu o tamanho do corpo" });
        },
      }),
    );
    this.app.post(
      "/lms/lesson/:slug",
      this.service.routes.postLesson,
      bodyLimit({
        maxSize: 100 * 1024,
        onError: (c) => {
          return c.json({ message: "Excedeu o tamanho do corpo" });
        },
      }),
    );
    this.app.post(
      "/lms/lesson/completed/:slug",
      this.service.routes.postCompleteLesson,
      bodyLimit({
        maxSize: 100 * 1024,
        onError: (c) => {
          return c.json({ message: "Excedeu o tamanho do corpo" });
        },
      }),
    );
    this.app.get("/lms/lessons/:courseSlug", this.service.routes.getLessons);
    this.app.get("/lms/courses", this.service.routes.getCourses);
    this.app.get(
      "/lms/lessons/completed/:courseSlug",
      this.service.routes.getCompletedLessons,
    );
    this.app.get("/lms/certificates", this.service.routes.getCertificates);
  }
  middlewares() {
    this.app.use("/lms/course", AuthMiddleware);
    this.app.use("/lms/lesson/:slug", AuthMiddleware);
    this.app.use("/lms/lesson/completed/:slug", AuthMiddleware);
    this.app.use("/lms/lessons/:courseSlug", AuthMiddleware);
    this.app.use("/lms/courses", AuthMiddleware);
    this.app.use("/lms/lessons/completed/:courseSlug", AuthMiddleware);
    this.app.use("/lms/certificates", AuthMiddleware);
  }
}
