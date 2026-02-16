const path = require("path");
const Database = require("better-sqlite3");
const logger = require("./logger");

const DB_PATH = process.env.DB_PATH || "./data/seen_jobs.db";

let db;

function init() {
  const resolvedPath = path.resolve(DB_PATH);
  db = new Database(resolvedPath);
  db.pragma("journal_mode = WAL");

  db.exec(`
    CREATE TABLE IF NOT EXISTS seen_jobs (
      refnr TEXT PRIMARY KEY,
      first_seen_at TEXT NOT NULL,
      search_term TEXT,
      category TEXT
    )
  `);

  // Clean entries older than 30 days
  const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const result = db.prepare("DELETE FROM seen_jobs WHERE first_seen_at < ?").run(cutoff);
  if (result.changes > 0) {
    logger.info(`Cleaned ${result.changes} old dedup entries`);
  }

  logger.info("Dedup database initialized", { path: resolvedPath });
}

function isJobSeen(refnr) {
  const row = db.prepare("SELECT 1 FROM seen_jobs WHERE refnr = ?").get(refnr);
  return !!row;
}

function markJobSeen(refnr, searchTerm, category) {
  db.prepare(
    "INSERT OR IGNORE INTO seen_jobs (refnr, first_seen_at, search_term, category) VALUES (?, ?, ?, ?)"
  ).run(refnr, new Date().toISOString(), searchTerm, category);
}

function close() {
  if (db) db.close();
}

module.exports = { init, isJobSeen, markJobSeen, close };
