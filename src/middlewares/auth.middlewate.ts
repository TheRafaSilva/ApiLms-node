import type { Context, Next } from "hono";
import { HashedLogin } from "../api/utils/createHash.ts";
import { UserRepository } from "../api/repository/user.repository.ts";
import { db } from "../api/database/database.ts";

const queery = new UserRepository(db);
export async function AuthMiddleware(c: Context, next: Next) {
  const cookie = c.req.header("Cookie")?.replace("__sid=", "").split(";");

  console.log(cookie);
  if (!cookie) {
    c.status(403);
    return c.json({ message: "Sessão invalida" });
  }
  const sessionHash = await new HashedLogin(cookie[0]).sid_hash();

  const session = queery.selectSession({ sid_hash: sessionHash });

  if (!session) {
    c.status(409);
    return c.json({ message: "Sessão inválida" });
  }

  if (session?.revoked === 1) {
    c.status(409);
    return c.json({ message: "Sessão inválida" });
  }

  if (Date.now() / 1000 > session.expires_ms) {
    const changes = queery.revokedSession({ sid_hash: sessionHash });
    if (!changes) {
      c.status(500);
      return c.json({ message: "Erro ao revogar sessão" });
    }
  }

  c.set("users", {
    id: session.id,
    name: session.name,
    email: session.email,
    role: session.role,
    cookie: sessionHash,
  });

  await next();
}
