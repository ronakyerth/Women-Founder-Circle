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
    ALTER TABLE applications ADD COLUMN IF NOT EXISTS image_url VARCHAR(1000);
  `);
  console.log("Schema updated successfully.");
  await pool.end();
}

main().catch(console.error);
