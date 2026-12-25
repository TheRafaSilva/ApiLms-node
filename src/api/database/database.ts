import { DatabaseSync } from "node:sqlite";
import { tables } from "./tables.ts";

export const db = new DatabaseSync("./db.sqlite");
db.exec(`${tables}`);
