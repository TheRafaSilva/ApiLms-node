import type { DatabaseSync } from "node:sqlite";

export class LmsRepository {
  db: DatabaseSync;
  constructor(db: DatabaseSync) {
    this.db = db;
  }

  inserCourse({
    slug,
    name,
    description,
    lessons,
    hours,
  }: {
    slug: string;
    name: string;
    description: string;
    lessons: string;
    hours: string;
  }) {
    return this.db
      .prepare(
        /*SQL */ ` 
    
        INSERT OR IGNORE INTO "courses" (
            "slug","name","description",
            "lessons","hours"
        ) VALUES (
            ?,?,?,?,?
        )
        
    `,
      )
      .run(slug, name, description, lessons, hours);
  }
  selectCourseSlug({ slug }: { slug: string }) {
    return this.db
      .prepare(
        /*SQL */ `
    
      SELECT "slug","id" FROM "courses" WHERE "slug" = ?
      
    `,
      )
      .get(slug) as { slug: string; id: number };
  }
  inserLesson({
    slug,
    name,
    description,
    lesson_id,
    seconds,
    free,
  }: {
    slug: string;
    name: string;
    description: string;
    lesson_id: number;
    seconds: number;
    free: number;
  }) {
    return this.db
      .prepare(
        /*SQL */ `
    
      INSERT OR IGNORE INTO "lessons" (
        "slug","name","description",
        "course_id","seconds","free"
      )VALUES(
        ?,?,?,?,?,?
      )
      
    `,
      )
      .run(slug, name, description, lesson_id, seconds, free);
  }
  selectLesson({ slugLesson }: { slugLesson: string }) {
    return this.db
      .prepare(
        /*SQL */ `
    
      SELECT "slug" FROM "lessons" WHERE "slug" = ?
      
    `,
      )
      .get(slugLesson) as { slug: string };
  }
  inserLessonCompleted({
    user_id,
    lesson_id,
  }: {
    user_id: number;
    lesson_id: number;
  }) {
    return this.db
      .prepare(
        /*SQL */ `
    
      INSERT OR IGNORE INTO "lessons_completed" (
        "user_id","lesson_id"
      )VALUES (
        ?,?
      )
      
    `,
      )
      .run(user_id, lesson_id);
  }
  selectLessonSlug({ slug }: { slug: string }) {
    return this.db
      .prepare(
        /*SQL */ `
    
      SELECT "id" FROM "lessons" WHERE "slug" = ?
      
    `,
      )
      .get(slug) as { id: number };
  }
  selectCourses() {
    return this.db
      .prepare(
        /*SQL */ `
    
      SELECT "slug","name","description","lessons","hours" FROM "courses"
      
    `,
      )
      .all() as {
      slug: string;
      name: string;
      description: string;
      lessons: number;
      hours: number;
    }[];
  }
  selectLessons({ course_slug }: { course_slug: string }) {
    return (
      (this.db
        .prepare(
          /*SQL */ `
    
      SELECT "l"."slug","l"."name","l"."description","l"."seconds","l"."free" FROM "lessons" AS "l"
       INNER JOIN "courses" AS "c" ON "l"."course_id" = "c"."id" WHERE "c"."slug" = ?
      
    `,
        )
        .all(course_slug) as {
        slug: string;
        name: string;
        description: string;
        seconds: number;
        free: number;
      }[]) || undefined
    );
  }
  selectLessonsCompleted({ course_id }: { course_id: number }) {
    return (
      (this.db
        .prepare(
          /*SQL */ `
    
      SELECT "l"."slug","l"."name","l"."description" FROM "lessons_completed" AS "lc" INNER JOIN "lessons" AS "l" 
      ON "lc"."lesson_id" = "l"."id"
      INNER JOIN "courses" AS "c" 
       WHERE "l"."course_id" = ?
       
    `,
        )
        .all(course_id) as {
        slug: string;
        name: string;
        description: string;
      }[]) || undefined
    );
  }
}
