import { Sequelize } from "sequelize";
import { env } from "./env.js";
import { logger } from "../utils/logger.js";

export const sequelize = new Sequelize(env.db.name, env.db.user, env.db.password, {
  host: env.db.host,
  port: env.db.port,
  dialect: "mysql",
  logging: env.nodeEnv === "development" ? (msg) => logger.debug(msg) : false,
  define: {
    underscored: true,
    timestamps: true,
    paranoid: false
  },
  pool: {
    min: 0,
    max: 10,
    acquire: 30000,
    idle: 10000
  }
});
