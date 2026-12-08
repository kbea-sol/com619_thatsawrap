import pg from 'pg'
import fs from 'node:fs'
import path from 'node:path'
const { Pool } = pg

// password stored here as the database is just for testing with throwaway data
const E2E_DATABASE_URL = 'postgresql://postgres:56d84b33a5287b45e52925c7041eac5379f4da2933e17eefdad82e9bc8f045cd@db:5432/thatsawrap'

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