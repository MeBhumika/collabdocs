
import "reflect-metadata";
import dotenv from "dotenv";
import { DataSource } from "typeorm";
import fs from "fs";
import path from "path";

dotenv.config();

export const AppDataSource = new DataSource({
  type: "mysql",
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 4000,
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  ssl: {
    ca: fs.readFileSync(
      path.resolve(__dirname, "../../certs/ca.pem"),
      "utf8"
    ),
    rejectUnauthorized: true,
  },

  synchronize: process.env.NODE_ENV !== "production",
  logging: process.env.NODE_ENV === "development",

  entities: [__dirname + "/../entities/*.{ts,js}"],
  migrations: [],
  subscribers: [],
});
