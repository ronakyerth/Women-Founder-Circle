import pkg from "pg";
const { Pool } = pkg;
import fs from 'fs';
import dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function main() {
  const result = await pool.query(`SELECT * FROM applications`);
  const rows = result.rows;
  
  let sql = 'DELETE FROM applications;\n';
  
  for (const row of rows) {
    const keys = Object.keys(row);
    const values = keys.map(k => {
      if (row[k] === null) return 'NULL';
      if (typeof row[k] === 'number') return row[k];
      if (row[k] instanceof Date) return "'" + row[k].toISOString() + "'";
      return "'" + String(row[k]).replace(/'/g, "''") + "'";
    });
    sql += 'INSERT INTO applications (' + keys.join(', ') + ') VALUES (' + values.join(', ') + ');\n';
  }
  
  fs.writeFileSync('dump.sql', sql);
  console.log("Dump created successfully.");
  await pool.end();
}

main().catch(console.error);
