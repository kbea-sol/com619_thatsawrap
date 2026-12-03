import pg from 'pg'
import fs from 'node:fs'
import path from 'node:path'
const { Pool } = pg

const E2E_DATABASE_URL = process.env.E2E_DATABASE_URL

if (!E2E_DATABASE_URL) {
    throw new Error('E2E_DATABASE_URL must be set.')
}

const pool = new Pool({
    connectionString:
        E2E_DATABASE_URL
})

export async function resetDatabase() {
    const { rows } = await pool.query(
        `SELECT tablename FROM pg_tables WHERE schemaname = 'public'`,
    );

    if (rows.length > 0) {
        const tables = rows.map((r) => `"${r.tablename}"`).join(', ');
        // empty all tables and reset ID counters
        await pool.query(`TRUNCATE ${tables} RESTART IDENTITY CASCADE`);
    }

    const seed = fs.readFileSync(path.join(__dirname, 'seed_database.sql'), 'utf8');

    await pool.query(seed);
}