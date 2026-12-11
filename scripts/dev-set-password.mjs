#!/usr/bin/env node
/**
 * Dev helper: set password for an existing user in gym.db (local only).
 * Usage: NEW_PASSWORD='your-secret' node scripts/dev-set-password.mjs alien17
 */
import bcrypt from 'bcryptjs';
import Database from 'better-sqlite3';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const name = process.argv[2]?.trim();
const password = process.env.NEW_PASSWORD?.trim();

if (!name || !password) {
  console.error('Usage: NEW_PASSWORD=... node scripts/dev-set-password.mjs <username>');
  process.exit(1);
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dbPath = process.env.DB_PATH?.trim() || join(root, 'gym.db');
const db = new Database(dbPath);
const row = db.prepare('SELECT 1 FROM users WHERE name = ?').get(name);
if (!row) {
  console.error(`User not found: ${name}`);
  process.exit(1);
}

const hash = await bcrypt.hash(password, 10);
db.prepare('UPDATE users SET password_hash = ? WHERE name = ?').run(hash, name);
db.close();
console.log(`Password updated for ${name} in ${dbPath}`);
