import { Router } from "express";
import { z } from "zod";
import { auth } from "../middleware/auth.js";
import { Appointment, ConsultationRecord, Counselor, Notification, Order, User } from "../models/index.js";
import { ok } from "../utils/response.js";

export const appointmentRoutes = Router();

appointmentRoutes.get("/", auth, async (req, res) => {
  let where = { userId: req.user.id };
  if (req.user.role === "counselor") {
    const counselor = await Counselor.findOne({ where: { userId: req.user.id } });
    where = counselor ? { counselorId: counselor.id } : { userId: req.user.id };
  }
  if (req.user.role === "admin" || req.user.role === "support") where = {};
  const include = [
    { model: Counselor, include: [{ model: User, attributes: ["nickname", "avatar"] }] },
    { model: User, as: "Client", attributes: ["nickname", "avatar"] }
  ];
  const items = await Appointment.findAll({ where, include, order: [["startsAt", "DESC"]] });
  ok(res, { items });
});

appointmentRoutes.post("/", auth, async (req, res) => {
  const input = z.object({
    counselorId: z.number().int(),
    startsAt: z.string().datetime(),
    method: z.enum(["text", "voice", "video"])
  }).parse(req.body);
  const counselor = await Counselor.findByPk(input.counselorId);
  const startsAt = new Date(input.startsAt);
  const appointment = await Appointment.create({
    userId: req.user.id,
    counselorId: counselor.id,
    startsAt,
    endsAt: new Date(startsAt.getTime() + 50 * 60 * 1000),
    method: input.method,
    amount: counselor.price
  });
  const order = await Order.create({
    orderNo: `A${Date.now()}${appointment.id}`,
    userId: req.user.id,
    type: "appointment",
    targetId: appointment.id,
    amount: counselor.price
  });
  await Notification.create({
    userId: req.user.id,
    title: "预约已创建",
    content: "请在订单页完成沙箱支付以确认咨询时段。",
    type: "appointment"
  });
  ok(res, { appointment, order });
});

appointmentRoutes.patch("/:id/cancel", auth, async (req, res) => {
  await Appointment.update({ status: "cancelled" }, { where: { id: req.params.id, userId: req.user.id } });
  ok(res);
});

appointmentRoutes.get("/:id/record", auth, async (req, res) => {
  const record = await ConsultationRecord.findOne({ where: { appointmentId: req.params.id } });
  ok(res, { record });
});
