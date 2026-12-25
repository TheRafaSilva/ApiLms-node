import type { Context } from "hono";
import { UserRepository } from "../repository/user.repository.ts";
import { db } from "../database/database.ts";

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
  };
}
