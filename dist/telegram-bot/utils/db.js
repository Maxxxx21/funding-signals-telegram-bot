"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.closePool = exports.query = exports.pool = void 0;
const pg_1 = require("pg");
require("dotenv/config");
exports.pool = new pg_1.Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: parseInt(process.env.DB_PORT || "5432", 10),
});
exports.pool.on('error', (err, client) => {
    console.error("Unexpected problem with DATABASE: ", err);
    process.exit(-1);
});
const query = async (text, params) => {
    return exports.pool.query(text, params);
};
exports.query = query;
const closePool = () => exports.pool.end();
exports.closePool = closePool;
