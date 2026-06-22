import { Router } from "express";
import { adminRoutes } from "./admin.js";
import { appointmentRoutes } from "./appointments.js";
import { articleRoutes } from "./articles.js";
import { authRoutes } from "./auth.js";
import { counselorRoutes } from "./counselors.js";
import { courseRoutes } from "./courses.js";
import { orderRoutes } from "./orders.js";
import { testRoutes } from "./tests.js";
import { uploadRoutes } from "./uploads.js";
import { userRoutes } from "./users.js";

export const routes = Router();

routes.use("/auth", authRoutes);
routes.use("/users", userRoutes);
routes.use("/counselors", counselorRoutes);
routes.use("/appointments", appointmentRoutes);
routes.use("/courses", courseRoutes);
routes.use("/orders", orderRoutes);
routes.use("/tests", testRoutes);
routes.use("/articles", articleRoutes);
routes.use("/uploads", uploadRoutes);
routes.use("/admin", adminRoutes);
