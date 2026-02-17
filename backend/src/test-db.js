
import { pool } from "./db/db.js";

async function testConnection() {
    try {
        console.log("Testing DB connection...");
        const client = await pool.connect();
        console.log("Connected to pool.");
        const res = await client.query('SELECT 1');
        console.log("Query result:", res.rows[0]);
        client.release();
        process.exit(0);
    } catch (err) {
        console.error("DB Connection failed:", err);
        process.exit(1);
    }
}

testConnection();
