import pkg from "pg";
const { Pool } = pkg;
import dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function main() {
  await pool.query(`
    ALTER TABLE applications ALTER COLUMN image_url TYPE TEXT;
  `);
  console.log("Schema updated image_url to TEXT successfully.");
  await pool.end();
}

main().catch(console.error);
