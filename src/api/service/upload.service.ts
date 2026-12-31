import type { Context } from "hono";
import { LmsRepository } from "../repository/lms.repository.ts";
import { db } from "../database/database.ts";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

export class ServiceUpload {
  query = new LmsRepository(db);
  routes = {
    uploadFile: async (c: Context) => {
      const slugLesson = c.req.param("lessonSlug");

      if (!slugLesson) {
        c.status(404);
        return c.json({ message: "Forneça slug da aula" });
      }

      const body = await c.req.parseBody();
      const file = body["file"];
      if (typeof file === "string") {
        return;
      }

      const mkdirExists = readdir("./files");
      if (!mkdirExists) {
        const saveFile = await mkdir("./files/");
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      await writeFile(path.join("./files", file.name), buffer);

      if (!writeFile) {
        c.status(500);
        return c.json({ message: "Erro ao salvar foto" });
      }

      const changesUpdate = this.query.insertUpdateVideoLesson({
        videoName: file.name,
        lesson_slug: slugLesson,
      });

      c.status(201);
      return c.json({ message: "Upload de arquivo" });
    },
  };
}
