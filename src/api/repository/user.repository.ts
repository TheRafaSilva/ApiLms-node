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
}
