import pg from 'pg';
import fs from 'node:fs';
import path from 'node:path';

const { Client } = pg;

const E2E_DATABASE_URL = process.env.E2E_DATABASE_URL;

if (!E2E_DATABASE_URL) {
    throw new Error('E2E_DATABASE_URL must be set.');
}

export default async function populateAdditionalRecipes() {

    const client = new Client({
        connectionString: E2E_DATABASE_URL
    });

    try {
        await client.connect();

        const seed = fs.readFileSync(
            path.join(__dirname, 'test1_populateAdditionalRecipes.sql'),
            'utf8'
        );

        await client.query(seed);

    } finally {
        await client.end();
    }
}