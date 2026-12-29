import { expect, test } from "vitest";
import app from "./app.ts";
const appHono = app;

test("Post course", async () => {
  const res = await app.request("http://localhost:3000/lms/course", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: `__sid=0Bpx7M-HR-H47CYvkZFEiTAstML5K2_R4g2SXRyc2MQ`,
    },
    body: JSON.stringify({
      slug: "TesteSlug",
      name: "Teste curso",
      description: "teste descricao",
      lessons: 20,
      hours: 20,
    }),
  });
  expect(res.status).toBe(201);
  expect(await res.json()).toEqual({ message: "Curso adicionado" });
});
// test("Auth post create user - POST -  /auth/user/", async () => {
//   const res = await app.request("http://localhost:3000/auth/user", {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json",
//     },
//     body: JSON.stringify({
//       name: "Rafael",
//       username: "elevem",
//       email: "teste@gmail.com",
//       password: "rafaellinux123@",
//     }),
//   });
//   expect(res.status).toBe(201);
//   expect(await res.json()).toEqual({ message: "Usuário criado com sucesso" });
// });
// test("Auth login - POST -  /auth/user/", async () => {
//   const res = await app.request("http://localhost:3000/auth/login", {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json",
//     },
//     body: JSON.stringify({
//       name: "Rafael",
//       username: "elevem",
//       email: "teste@gmail.com",
//       password: "rafaellinux123@",
//     }),
//   });
//   expect(res.status).toBe(201);
//   expect(await res.json()).toEqual({ message: "Login feito" });
// });
test("Post Lesson ", async () => {
  const res = await app.request("http://localhost:3000/lms/lesson/TesteSlug", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: `__sid=0Bpx7M-HR-H47CYvkZFEiTAstML5K2_R4g2SXRyc2MQ`,
    },
    body: JSON.stringify({
      slug: "lessonSlugTeste",
      name: "Teste lesson",
      description: "teste descricao lesson",
      seconds: 20,
      free: 1,
    }),
  });

  expect(res.status).toBe(201);
  expect(await res.json()).toEqual({ message: "Aula postada" });
});

test("Post complete lesson slug", async () => {
  const res = await app.request(
    "http://localhost:3000/lms/lesson/completed/lessonSlugTeste",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `__sid=0Bpx7M-HR-H47CYvkZFEiTAstML5K2_R4g2SXRyc2MQ`,
      },
    },
  );
  expect(res.status).toBe(201);
  expect(await res.json()).toEqual({ message: "Aula completada" });
});
