import type { Hono } from "hono";
import { ServiceUpload } from "../service/upload.service.ts";
import { bodyLimit } from "hono/body-limit";

export class UploadController {
  app: Hono;
  service = new ServiceUpload();
  constructor(app: Hono) {
    this.app = app;
  }
  routes() {
    this.app.post(
      "/upload/:lessonSlug",
      this.service.routes.uploadFile,
      bodyLimit({
        maxSize: 100 * 2014 * 1024,
        onError: (c) => {
          return c.json({ message: "Limite atingido na imagem" });
        },
      }),
    );
  }
}
