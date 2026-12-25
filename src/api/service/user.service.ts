import type { Context } from "hono";
import { UserRepository } from "../repository/user.repository.ts";
import { db } from "../database/database.ts";
import { HashedLogin, randomBytesSync } from "../utils/createHash.ts";
import type { use } from "hono/jsx";

export class UserService {
  query = new UserRepository(db);
  routes = {
    postUser: async (c: Context) => {
      const { name, username, email, password }: Record<string, string> =
        await c.req.json();
      if (!name || !username || !email || !password) {
        c.status(409);
        return c.json({ message: "Dados incompletos" });
      }

      const { changes } = this.query.insertUser({
        name,
        username,
        email,
        password_hash: password,
        role: "admin",
      });

      if (!changes) {
        c.status(500);
        return c.json({ message: "Erro ao criar usuário" });
      }

      return c.json({ message: "Usuário criado com sucesso" });
    },
    postLogin: async (c: Context) => {
      const { email, password }: Record<string, string> = await c.req.json();

      const selectUser = this.query.selectUser({
        email,
        password_hash: password,
      });

      if (!selectUser) {
        c.status(404);
        return c.json({ message: "Dados incorretos" });
      }

      const data = Date.now() + 60 * 60 * 24 * 15 * 1000;

      const random = (await randomBytesSync(32)).toString("base64url");
      const hash = await new HashedLogin(random).sid_hash();

      console.log(random);
      const insertSession = this.query.inserSession({
        sid_hash: hash,
        id: selectUser.id,
        ip: "127.0.0.1",
        ua: "Browses",
        expires_ms: data,
      });
      c.status(201);
      return c.json({ message: "Login feito" });
    },
    getLogin: async (c: Context) => {
      const user = c.get("users");

      return c.json({ user });
    },
  };
}
