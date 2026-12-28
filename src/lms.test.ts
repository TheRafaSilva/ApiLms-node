import { expect, test } from "vitest";
import app from "./app.ts";
const appHono = app;
test("Auth post create user - POST -  /auth/user/", async () => {
  const res = await app.request("http://localhost:3000/auth/user", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: "Rafael",
      username: "elevem",
      email: "teste@gmail.com",
      password: "rafaellinux123@",
    }),
  });
  expect(res.status).toBe(201);
  expect(await res.json()).toEqual({ message: "Usuário criado com sucesso" });
});
test("Auth login - POST -  /auth/user/", async () => {
  const res = await app.request("http://localhost:3000/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: "Rafael",
      username: "elevem",
      email: "teste@gmail.com",
      password: "rafaellinux123@",
    }),
  });
  expect(res.status).toBe(201);
  expect(await res.json()).toEqual({ message: "Login feito" });
});
