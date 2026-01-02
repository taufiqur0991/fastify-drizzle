import "dotenv/config"; 
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import bcrypt from "bcrypt";
import { users } from "./schema.js";

async function main() {
  // 1. Buat koneksi database
  const connection = await mysql.createConnection({
    host: process.env.DATABASE_HOST,
    user: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE_NAME,
  });

  const db = drizzle({ client: connection });

  console.log("Seding data...");

  // 2. Hash password untuk admin pertama
  const hashedPassword = await bcrypt.hash("password", 10);

  // 3. Insert data admin
  try {
    const result = await db.insert(users).values({
      name: "Administrator",
      email: "admin@localhost.com",
      password: hashedPassword,
    }).$returningId();
    
    console.log("Inserted ID:", result);
  } catch (error) {
    console.error("failed seeding:", error.message);
  } finally {
    await connection.end();
    process.exit(0);
  }
}

main();