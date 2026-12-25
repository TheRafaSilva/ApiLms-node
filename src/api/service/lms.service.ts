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
  };
}
