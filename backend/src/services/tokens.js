import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const signToken = (user) => {
  return jwt.sign({ id: user.id, role: user.role }, env.jwtSecret, { expiresIn: "7d" });
};
