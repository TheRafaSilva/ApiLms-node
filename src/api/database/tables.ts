export const tables = /*SQL */ `
    CREATE TABLE IF NOT EXISTS "users" (
        "id" INTEGER PRIMARY KEY,
        "name" TEXT NOT NULL,
        "username"  TEXT NOT NULL UNIQUE,
        "email" TEXT NOT NULL ,
        "password_hash" TEXT NOT NULL,
        "role" TEXT NOT NULL CHECK ("role" IN ('admin','user','editor')),
        "creaated" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE("username","password_hash")
    ) STRICT;
    CREATE TABLE IF NOT EXISTS "courses" (
        "id" INTEGER PRIMARY KEY,
        "slug" TEXT NOT NULL UNIQUE,
        "name" TEXT NOT NULL,
        "description" TEXT NOT NULL,
        "lessons" INTEGER NOT NULL,
        "hours" INTEGER NOT NULL,
        "creaated" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )STRICT;
    CREATE TABLE IF NOT EXISTS "lessons" (
        "id" INTEGER PRIMARY KEY,
        "slug" TEXT NOT NULL,
        "name" TEXT NOT NULL,
        "description" TEXT NOT NULL,
        "lesson_id" INTEGER NOT NULL,
        "seconds" INTEGER NOT NULL,
        "free" INTEGER NOT NULL CHECK ("free" IN (0,1)),
        "creaated" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE("slug","lesson_id"),
        FOREIGN KEY ("lesson_id") REFERENCES "courses" ("id")
    )STRICT;
    CREATE TABLE IF NOT EXISTS "certificates" (
        "id" TEXT NOT NULL UNIQUE,
        "course_id" INTEGER NOT NULL,
        "user_id" INTEGER NOT NULL,
        "creaated" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY ("user_id") REFERENCES "users" ("id"),
        FOREIGN KEY ("course_id") REFERENCES "courses" ("id")

    )STRICT;
    CREATE TABLE IF NOT EXISTS "lessons_completed" (
        "id" INTEGER  PRIMARY KEY,
        "user_id" INTEGER NOT NULL,
        "lesson_id" INTEGER NOT NULL,
        "creaated" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE("lesson_id","user_id"),
        FOREIGN KEY ("user_id") REFERENCES "users" ("id"),
        FOREIGN KEY ("lesson_id") REFERENCES "lessons" ("id")
    )STRICT;
    CREATE TABLE IF NOT EXISTS "sessions" (
        "sid_hash" BLOB NOT NULL,
        "user_id" INTEGER NOT NULL,
        "ip" TEXT NOT NULL,
        "ua" TEXT NOT NULL,
        "expires_ms" INTEGER NOT NULL,
        "creaated" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "revoked" INTEGER NOT NULL CHECK ("revoked" IN (0,1)),
        FOREIGN KEY ("user_id") REFERENCES "users" ("id")
    )
`;
