import argon2 from "argon2";

export class PasswordCripted {
  async hash(pass: string) {
    const encripted = await argon2.hash(pass);
    console.log(encripted);
    return encripted;
  }
  async verify({ hash, pass }: { hash: string; pass: string }) {
    return argon2.verify(hash, pass);
  }
}
