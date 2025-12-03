import { Pool } from "pg";
import "dotenv/config";

export const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: parseInt(process.env.DB_PORT || "5432",10),
});

pool.on('error', (err: any, client: any) => {
    console.error("Unexpected problem with DATABASE: ", err);
    process.exit(-1);
});

export const query = async(text: string, params: any[]) => {
    return pool.query(text, params);
};

export const closePool = () => pool.end();