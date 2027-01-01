import type { Context } from "hono";
import { UserRepository } from "../repository/user.repository.ts";
import { db } from "../database/database.ts";
import { HashedLogin, randomBytesSync } from "../utils/createHash.ts";
import { PasswordCripted } from "../../utils/passwordCripted.ts";
import { setCookie } from "hono/cookie";
import { validatorType } from "../../utils/validate.ts";
import { getConnInfo } from "@hono/node-server/conninfo";

export class UserService {
  pass = new PasswordCripted();
  query = new UserRepository(db);
  validate = new validatorType();
  routes = {
    postUser: async (c: Context) => {
      const { name, username, email, password }: Record<string, string> =
        await c.req.json();
      const isNameString = this.validate.isString(name);
      const isUserNameString = this.validate.isString(username);
      const isEmail = this.validate.isEmail(email);
      const isPassword = this.validate.isPassword(password);
      if (!isNameString || !isUserNameString || !isEmail || !isPassword) {
        c.status(409);
        return c.json({ message: "Dados incompletos" });
      }

      const hashed = await this.pass.hash(isPassword);

      const { changes } = this.query.insertUser({
        name: isNameString,
        username: isUserNameString,
        email: isEmail,
        password_hash: hashed,
        role: "user",
      });

      if (!changes) {
        c.status(500);
        return c.json({ message: "Erro ao criar usuário" });
      }

      c.status(201);
      return c.json({ message: "Usuário criado com sucesso" });
    },
    postLogin: async (c: Context) => {
      const { email, password }: Record<string, string> = await c.req.json();

      const isEmail = this.validate.isEmail(email);
      const isPassword = this.validate.isPassword(password);

      if (!isEmail || !isPassword) {
        c.status(400);
        return c.json({ message: "Dados inválidos" });
      }

      const user = this.query.selectUserKey({ key: "email", value: email });
      const isTruePass = this.pass.verify({
        hash: user.password_hash,
        pass: isPassword,
      });

      const selectUser = this.query.selectUser({
        email: isEmail,
        password_hash: user.password_hash,
      });
      if (!isTruePass) {
        c.status(201);
        return c.json({ message: "Dados incorretos" });
      }

      if (!selectUser) {
        c.status(404);
        return c.json({ message: "Dados incorretos" });
      }

      const data = Date.now() + 60 * 60 * 24 * 15 * 1000;

      const random = (await randomBytesSync(32)).toString("base64url");
      const hash = await new HashedLogin(random).sid_hash();

      console.log(random);
      setCookie(c, "__sid", random, {
        path: "/",
        httpOnly: true,
        secure: false,
        sameSite: "Strict",
        maxAge: 150000,
      });

      console.log(random);
      const revokedSession = this.query.revokedSessionOld({ email: isEmail });
      if (!revokedSession) {
        c.status(500);
        return c.json({ message: "Erro" });
      }

      const insertSession = this.query.inserSession({
        sid_hash: hash,
        id: selectUser.id,
        ip: getConnInfo(c).remote.address || "127.0.0.1",
        ua: c.req.header("User-Agent") || "ua",
        expires_ms: data,
      });
      c.status(201);
      return c.json({ message: "Login feito" });
    },
    getLogin: async (c: Context) => {
      const user = c.get("users");

      const dadosUsuario = {
        nome: user.name,
        email: user.email,
      };
      return c.json({ dadosUsuario });
    },
    postResetPassword: async (c: Context) => {
      const { password, new_password }: Record<string, any> =
        await c.req.json();
      const isPasswordValid = this.validate.isPassword(password);
      const isNewPasswordValid = this.validate.isPassword(new_password);
      const user = c.get("users");
      if (!isPasswordValid || !isNewPasswordValid) {
        c.status(401);
        return c.json({ message: "Dados incompletos" });
      }
      const selectUser = this.query.selectUserKey({
        key: "email",
        value: user?.email,
      });

      if (!selectUser?.password_hash) {
        c.status(401);
        return c.json({ message: "Sessão inválida" });
      }

      const verifyPassword = await this.pass.verify({
        hash: selectUser.password_hash,
        pass: isPasswordValid,
      });

      if (!verifyPassword) {
        c.status(404);
        return c.json({ message: "Dados incorretos" });
      }

      const hashedPassword = await this.pass.hash(isNewPasswordValid);

      const updatePassword = this.query.insertNewPassword({
        email: user.email,
        password_new: hashedPassword,
      });

      if (!updatePassword.changes) {
        c.status(500);
        return c.json({ message: "Erro ao resetar senha" });
      }

      c.status(200);
      return c.json({ message: "Senha atualizada com sucesso" });
    },
    postRevokedSession: async (c: Context) => {
      const users = c.get("users");

      const revokedSession = this.query.revokedSession({
        sid_hash: users.cookie,
      });

      if (!revokedSession) {
        c.status(500);
        return c.json({ message: "Erro ao revogar sessão" });
      }

      c.status(200);
      return c.json({ message: "Revogada a sessão" });
    },
    postSendEmail: async (c: Context) => {
      const { email }: Record<string, any> = await c.req.json();

      const isEmail = this.validate.isEmail(email);
      if (!isEmail) {
        c.status(401);
        return c.json({ message: "Dados incompletos" });
      }

      const selectUser = this.query.selectUserKey({
        key: "email",
        value: isEmail,
      });

      if (!selectUser) {
        c.status(404);
        return c.json({ message: "Dados incorretos" });
      }

      c.status(200);
      return c.json({ url: "http://localhost:3000/auth/forgot/password" });
    },
    postForgotPassword: async (c: Context) => {
      const { email, new_password }: Record<string, any> = await c.req.json();

      const isEmail = this.validate.isEmail(email);
      const isPasswordValid = this.validate.isPassword(new_password);
      if (!isEmail || !isPasswordValid) {
        c.status(401);
        return c.json({ message: "Dados incompletos" });
      }

      const hashPassword = await this.pass.hash(isPasswordValid);

      const updatePassword = this.query.insertNewPassword({
        email: isEmail,
        password_new: hashPassword,
      });

      if (!updatePassword.changes) {
        c.status(500);
        return c.json({ message: "Erro" });
      }
      c.status(200);
      return c.json({ message: "Senha atualizada" });
    },
  };
}
