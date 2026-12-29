import type { Context } from "hono";
import { db } from "../database/database.ts";
import { LmsRepository } from "../repository/lms.repository.ts";
import { Certificate, randomUUID } from "node:crypto";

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

      const user = c.get("users");
      if (user.role !== "admin") {
        c.status(401);
        return c.json({ message: "Usuário não possui autorização" });
      }

      if (free !== 0 && free !== 1) {
        c.status(500);
        return c.json({ message: "O campo free dece ser 0 ou 1" });
      }

      const courseSelect = this.query.selectCourseSlug({ slug: slugCourse });

      if (!courseSelect?.id) {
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

      if (!insertLesson?.changes) {
        c.status(500);
        return c.json({ message: "Erro ao postar aula" });
      }

      c.status(201);
      return c.json({ message: "Aula postada" });
    },
    postCompleteLesson: async (c: Context) => {
      const slugLesson = c.req.param("slug");
      const user = c.get("users");

      if (!slugLesson) {
        c.status(404);
        return c.json({ message: "Slug não definido" });
      }

      const selectLesson = this.query.selectLessonSlug({ slug: slugLesson });

      if (!selectLesson?.id) {
        c.status(404);
        return c.json({ message: "Lesson não encontrada" });
      }

      const inserLessonCompleted = this.query.inserLessonCompleted({
        user_id: user.id,
        lesson_id: selectLesson.id,
      });

      const selectLessonsCompleted = this.query.selectLessonsCompleted({
        course_id: selectLesson.id,
      });

      const courseCompleted = this.query.selectCoursesSlug({
        course_id: selectLesson.id,
        user_id: user.id,
      });

      if (courseCompleted[0].completed === courseCompleted[0].lessons) {
        const selectCertificate = this.query.selectCertificate({
          user_id: user.id,
          course_id: courseCompleted[0].id,
        });
        const randomHash = randomUUID().slice(0, 14).replaceAll("-", "");

        if (selectCertificate?.id) {
          c.status(200);
          return c.json({
            message: "Certificado disponivel",
            certificates: selectCertificate.id,
          });
        }

        const insertCertificate = this.query.insertCertificate({
          id: randomHash,
          course_id: courseCompleted[0].id,
          user_id: user.id,
        });

        if (!insertCertificate.changes) {
          c.status(409);
          return c.json({ message: "Erro ao inserir certificado" });
        }

        c.status(201);
        return c.json({ message: "Certificado gerado" });
      }

      c.status(201);
      return c.json({ message: "Aula completada" });
    },
    getLessons: async (c: Context) => {
      const slug = c.req.param("courseSlug");
      if (!slug) {
        c.status(404);
        return c.json({ message: "Forneça o slug do curso" });
      }
      const course = this.query.selectLessons({ course_slug: slug });

      if (!course) {
        c.status(404);
        return c.json({ message: "Aulas não encontradas" });
      }

      c.status(200);
      return c.json({ course });
    },
    getCourses: async (c: Context) => {
      const courses = this.query.selectCourses();

      c.status(200);
      return c.json({ courses });
    },
    getCompletedLessons: async (c: Context) => {
      const slug = c.req.param("courseSlug");
      if (!slug) {
        c.status(404);
        return c.json({ message: "Forneça um slug" });
      }
      const course = this.query.selectCourseSlug({ slug });

      if (!course) {
        c.status(404);
        return c.json({ message: "Nenhum curso encontrado" });
      }
      const completed = this.query.selectLessonsCompleted({
        course_id: course.id,
      });

      if (!completed) {
        c.status(500);
        return c.json({ message: "Erro ao pegar aulas completadas" });
      }

      c.status(200);
      return c.json({ completed });
    },
    getCertificates: async (c: Context) => {
      const user = c.get("users");

      const certificates = this.query.selectCertificatesUserId({
        user_id: user.id,
      });

      if (!certificates) {
        c.status(404);
        return c.json({ message: "Nenhum certificado disponivel" });
      }

      c.status(201);
      return c.json({ certificates });
    },
  };
}
