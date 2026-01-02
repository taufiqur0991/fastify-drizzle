import fp from "fastify-plugin";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "../db/schema.js"; 

export default fp(async (fastify) => {
  const connection = mysql.createPool({
    host: process.env.DATABASE_HOST,
    user: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });
    
  const db = drizzle(connection, { schema, mode: 'default' });

  fastify.decorate("db", db);

  fastify.addHook("onClose", async () => {
    await connection.end();
  });
});