import type { Context } from "hono";
import { db } from "../database/database.ts";
import { LmsRepository } from "../repository/lms.repository.ts";

export class LmsService {
  query = new LmsRepository(db);

  routes = {
    postCourse: async (c: Context) => {
      const { slug, name, description, lessons, hours }: Record<string, any> =
        await c.req.json();

      if (!slug || !name || !lessons || !description || !hours) {
        c.status(409);
        return c.json({ message: "Dados inválidos" });
      }

      const role = c.get("users");

      if (role.role !== "admin") {
        c.status(401);
        return c.json({ message: "Sem permissão" });
      }

      const selectCourse = this.query.selectCourseSlug({ slug });

      if (selectCourse?.slug) {
        c.status(409);
        return c.json({ message: "Slug do curso já existe" });
      }

      const changes = this.query.inserCourse({
        slug,
        name,
        description,
        lessons,
        hours,
      });

      if (!changes) {
        c.status(500);
        return c.json({ message: "Erro ao inserir curso" });
      }

      c.status(201);

      return c.json({ message: "Curso adicionado" });
    },
    postLesson: async (c: Context) => {
      const { slug, name, description, seconds, free }: Record<string, any> =
        await c.req.json();
      const slugCourse = c.req.param("slug");

      if (!slugCourse) {
        c.status(404);
        return c.json({ message: "Slug não definido" });
      }

      if (free !== 0 && free !== 1) {
        c.status(500);
        return c.json({ message: "O campo free dece ser 0 ou 1" });
      }

      const courseSelect = this.query.selectCourseSlug({ slug: slugCourse });

      if (!courseSelect.id) {
        c.status(404);
        return c.json({ message: "Curso não encontrado" });
      }

      const selectLesson = this.query.selectLesson({ slugLesson: slug });

      if (selectLesson?.slug) {
        c.status(409);
        return c.json({ message: "Slug da aula já existe" });
      }

      const insertLesson = this.query.inserLesson({
        slug,
        name,
        description,
        lesson_id: courseSelect.id,
        seconds,
        free,
      });

      if (!insertLesson.changes) {
        c.status(500);
        return c.json({ message: "Erro ao postar aula" });
      }

      c.status(201);
      return c.json({ message: "Aula postada" });
    },
  };
}
