import type { Hono } from "hono";
import { cors } from "hono/cors";
import { secureHeaders } from "hono/secure-headers";

export class UtilsMiddlewaresGlobal {
  app: Hono;
  constructor(app: Hono) {
    this.app = app;
  }

  middlewaresGlobals() {
    this.app.use(
      "*",
      secureHeaders({
        xXssProtection: "1",
      }),
    );
    this.app.use(
      "*",
      cors({
        origin: "http://127.0.0.1/",
        allowHeaders: ["X-Customer-Header", "Upgrade-Insecure-Requests"],
        allowMethods: ["POST", "GET", "UPDATE", "DELETE"],
        exposeHeaders: ["Content-Length", "X-Kuma-Revision"],
        maxAge: 600,
        credentials: true,
      }),
    );
    this.app.use("*", async (c, next) => {
      const headerContentType = c.req.header("Content-Type");
      if (headerContentType !== "application/json") {
        c.status(401);
        return c.json({ message: "Use content-type application/json" });
      }

      await next();
    });
  }
}
