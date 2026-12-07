import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import type { Database, Trip } from "./types";

/**
 * Einfacher, dateibasierter Inhaltsspeicher (data/db.json).
 * Alle Zugriffe laufen über dieses Modul – soll später eine echte Datenbank
 * (z. B. SQLite/Postgres) verwendet werden, wird nur diese Datei ersetzt.
 */
export const DATA_DIR = path.resolve(/*turbopackIgnore: true*/ process.env.DATA_DIR ?? "./data");
export const MEDIA_DIR = path.join(DATA_DIR, "media");
const DB_FILE = path.join(DATA_DIR, "db.json");

let cache: { mtime: number; db: Database } | null = null;
let queue: Promise<unknown> = Promise.resolve();

const EMPTY_PAGE = { title: "", intro: "", sections: [] };
const emptyDb = (): Database => ({
  version: 1,
  images: [],
  places: [],
  trips: [],
  pages: {
    home: { ...EMPTY_PAGE },
    allgemeines: { ...EMPTY_PAGE },
    infos: { ...EMPTY_PAGE },
    impressum: { ...EMPTY_PAGE },
    datenschutz: { ...EMPTY_PAGE },
  },
});

export async function readDb(): Promise<Database> {
  try {
    const stat = await fs.stat(DB_FILE);
    if (cache && cache.mtime === stat.mtimeMs) return cache.db;
    const db = JSON.parse(await fs.readFile(DB_FILE, "utf8")) as Database;
    cache = { mtime: stat.mtimeMs, db };
    return db;
  } catch (e: unknown) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return emptyDb();
    throw e;
  }
}

/** Serialisierte Schreibzugriffe mit atomarem Ersetzen der Datei. */
export function mutateDb<T>(fn: (db: Database) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const db = structuredClone(await readDb());
    const result = await fn(db);
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmp = `${DB_FILE}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(db, null, 2));
    await fs.rename(tmp, DB_FILE);
    cache = null;
    return result;
  });
  queue = run.catch(() => undefined);
  return run;
}

export function isPublished(t: Trip, now = new Date()) {
  return t.status === "published" && new Date(t.publishDate) <= now;
}

export async function publishedTrips() {
  const db = await readDb();
  return db.trips
    .filter((t) => isPublished(t))
    .sort((a, b) => b.startDate.localeCompare(a.startDate));
}

export function newId(prefix = "") {
  return prefix + crypto.randomUUID().replace(/-/g, "").slice(0, 12);
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "eintrag";
}
