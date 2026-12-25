import type { Context } from "hono";

export class UserService {
  routes = {
    getTest: async (c: Context) => {
      return c.json({ message: "Hello World" });
    },
  };
}
