import { DatabaseSync } from "node:sqlite";
import { tables } from "./tables.ts";

export const db = new DatabaseSync("./db.sqlite");
db.exec(`${tables}`);

db.exec(/*SQL */ `
    PRAGMA journal_mode=WAL;    
    PRAGMA foreign_keys=ON;
    PRAGMA integrity_check;
    PRAGMA cache_size = 4096;    
`);
