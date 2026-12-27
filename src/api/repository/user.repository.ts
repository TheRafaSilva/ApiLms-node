import type { DatabaseSync } from "node:sqlite";

export class UserRepository {
  db: DatabaseSync;
  constructor(db: DatabaseSync) {
    this.db = db;
  }

  insertUser({
    name,
    username,
    email,
    password_hash,
    role,
  }: {
    name: string;
    username: string;
    email: string;
    password_hash: string;
    role: string;
  }) {
    return this.db
      .prepare(
        /*SQL */ `
    
        INSERT OR IGNORE INTO "users" (
            "name", "username", "email",
            "password_hash","role"
        )
        VALUES (
            ?,?,?,?,?
        )
        
    `,
      )
      .run(name, username, email, password_hash, role);
  }
  selectUser({
    email,
    password_hash,
  }: {
    email: string;
    password_hash: string;
  }) {
    return this.db
      .prepare(
        /*SQL */ `
    
        SELECT "id","email","password_hash" FROM "users" 
        WHERE "email" = ? AND "password_hash" = ? 
        
    `,
      )
      .get(email, password_hash) as {
      id: number;
      email: string;
      password_hash: string;
    };
  }
  selectUserKey({ key, value }: { key: string; value: string }) {
    return this.db
      .prepare(
        /*SQL */ `
    
      SELECT "id","password_hash"  FROM "users" WHERE ${key} = ?
      
    `,
      )
      .get(value) as { password_hash: string; id: number };
  }
  inserSession({
    sid_hash,
    id,
    ip,
    ua,
    expires_ms,
  }: {
    sid_hash: Buffer;
    id: number;
    ip: string;
    ua: string;
    expires_ms: number;
  }) {
    return this.db
      .prepare(
        /*SQL */ `
  
        INSERT OR IGNORE INTO "sessions" (
            "sid_hash","user_id",
            "ip","ua","expires_ms","revoked"
        )
        VALUES (
            ?,?,?,?,?,?
        )
        
    `,
      )
      .run(sid_hash, id, ip, ua, Number(Math.floor(expires_ms / 1000)), 0);
  }
  selectSession({ sid_hash }: { sid_hash: Buffer }) {
    return this.db
      .prepare(
        /*SQL */ `
    
      SELECT "u"."id","u"."name","u"."email","s"."revoked","s"."expires_ms","u"."role" FROM "sessions" AS "s" INNER JOIN "users" AS "u"
      ON "s"."user_id" = "u"."id" WHERE "s"."sid_hash" = ?
      
    `,
      )
      .get(sid_hash) as {
      id: number;
      name: string;
      email: string;
      revoked: number;
      expires_ms: number;
      role: string;
    };
  }
  revokedSession({ sid_hash }: { sid_hash: Buffer }) {
    return this.db
      .prepare(
        /*SQL */ `
    
      UPDATE "sessions" SET "revoked" = 1
      WHERE "sid_hash" = ?
      
    `,
      )
      .run(sid_hash);
  }
  insertNewPassword({
    email,
    password_new,
  }: {
    email: string;
    password_new: string;
  }) {
    return this.db
      .prepare(
        /*SQL */ `
    
      UPDATE "users" SET "password_hash" = ?
      WHERE "email" = ? 
      
    `,
      )
      .run(password_new, email);
  }
  revokedSessionOld({ email }: { email: string }) {
    return this.db
      .prepare(
        /*SQL */ `
      
    
      UPDATE "sessions" SET "revoked" = 1 FROM "users" AS "u"
      WHERE "sessions"."user_id" = "u"."id" AND "u"."email" = ?
      
    `,
      )
      .run(email);
  }
}
