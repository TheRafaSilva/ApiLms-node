export class validatorType {
  isString(x: string): string | undefined {
    if (typeof x !== "string") {
      return undefined;
    } else {
      return x;
    }
  }
  isNumber(x: number): number | undefined {
    if (typeof x !== "number") {
      return undefined;
    } else {
      return x;
    }
  }

  isSlug(x: string): string | undefined {
    if (!x.includes("-")) {
      return undefined;
    } else {
      return x.toLocaleLowerCase();
    }
  }

  isEmail(x: string): string | undefined {
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!regexEmail.test(x)) {
      return undefined;
    } else {
      return x;
    }
  }

  isPassword(x: string): string | undefined {
    if (x.length < 8) {
      return undefined;
    } else {
      return x;
    }
  }
}
