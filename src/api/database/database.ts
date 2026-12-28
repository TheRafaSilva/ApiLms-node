import { DatabaseSync } from "node:sqlite";
import { tables } from "./tables.ts";

export const db = new DatabaseSync("./testesEnd.sqlite");
db.exec(`${tables}`);
