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
    
      SELECT "slug" FROM "courses" WHERE "slug" = ?
      
    `,
      )
      .get(slug) as { slug: string };
  }
}
