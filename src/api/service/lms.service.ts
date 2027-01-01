import type { Context } from "hono";
import { db } from "../database/database.ts";
import { LmsRepository } from "../repository/lms.repository.ts";
import { Certificate, randomUUID } from "node:crypto";
import { validatorType } from "../../utils/validate.ts";

export class LmsService {
  query = new LmsRepository(db);
  validate = new validatorType();

  routes = {
    postCourse: async (c: Context) => {
      let { slug, name, description, lessons, hours }: Record<string, any> =
        await c.req.json();

      const slugIsValid = this.validate.isSlug(slug);
      const nameIsString = this.validate.isString(name);
      const descriptionIsString = this.validate.isString(description);
      const lessonsIsNumber = this.validate.isString(lessons);
      const hoursIsNumber = this.validate.isString(hours);

      if (
        !slugIsValid ||
        !nameIsString ||
        !lessonsIsNumber ||
        !descriptionIsString ||
        !hoursIsNumber
      ) {
        c.status(409);
        return c.json({ message: "Dados inválidos" });
      }

      const role = c.get("users");

      if (role.role !== "admin") {
        c.status(401);
        return c.json({ message: "Sem permissão" });
      }

      const selectCourse = this.query.selectCourseSlug({ slug: slugIsValid });

      if (selectCourse?.slug) {
        c.status(409);
        return c.json({ message: "Slug do curso já existe" });
      }

      const changes = this.query.inserCourse({
        slug: slugIsValid,
        name: nameIsString,
        description: descriptionIsString,
        lessons: lessonsIsNumber,
        hours: hoursIsNumber,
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

      const isSlug = this.validate.isSlug(slug);
      const isNameString = this.validate.isString(name);
      const isDescriptionString = this.validate.isString(description);
      const isSecondsNumber = this.validate.isNumber(seconds);
      const isFreeNumber = this.validate.isNumber(free);

      if (
        !isSlug ||
        !isNameString ||
        !isDescriptionString ||
        !isSecondsNumber ||
        !isFreeNumber
      ) {
        c.status(400);
        return c.json({ message: "Dados inválidos" });
      }

      if (!slugCourse) {
        c.status(404);
        return c.json({ message: "Slug não definido" });
      }

      const user = c.get("users");
      if (user.role !== "admin") {
        c.status(401);
        return c.json({ message: "Usuário não possui autorização" });
      }

      if (isFreeNumber !== 0 && isFreeNumber !== 1) {
        c.status(500);
        return c.json({ message: "O campo free dece ser 0 ou 1" });
      }

      const courseSelect = this.query.selectCourseSlug({ slug: slugCourse });

      if (!courseSelect?.id) {
        c.status(404);
        return c.json({ message: "Curso não encontrado" });
      }

      const selectLesson = this.query.selectLesson({ slugLesson: isSlug });

      if (selectLesson?.slug) {
        c.status(409);
        return c.json({ message: "Slug da aula já existe" });
      }

      const insertLesson = this.query.inserLesson({
        slug: isSlug,
        name: isNameString,
        description: isDescriptionString,
        lesson_id: courseSelect.id,
        seconds: isSecondsNumber,
        free: isFreeNumber,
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
