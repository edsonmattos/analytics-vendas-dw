import "dotenv/config";
import mysql from "mysql2/promise";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Variável de ambiente ${name} não definida. Copie .env.example para .env e preencha as credenciais.`,
    );
  }
  return value;
}

export function createPool() {
  return mysql.createPool({
    host: requireEnv("DB_HOST"),
    port: Number(process.env.DB_PORT ?? 3306),
    user: requireEnv("DB_USER"),
    password: requireEnv("DB_PASSWORD"),
    database: requireEnv("DB_NAME"),
    charset: "utf8mb4",
    connectionLimit: 5,
    dateStrings: true,
  });
}
