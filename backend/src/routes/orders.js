import { Router } from "express";
import { auth } from "../middleware/auth.js";
import { Order, Payment } from "../models/index.js";
import { payOrderInSandbox } from "../services/payment.js";
import { ok } from "../utils/response.js";

export const orderRoutes = Router();

orderRoutes.get("/", auth, async (req, res) => {
  const items = await Order.findAll({
    where: { userId: req.user.id },
    include: [Payment],
    order: [["createdAt", "DESC"]]
  });
  ok(res, { items });
});

orderRoutes.post("/:id/pay", auth, async (req, res) => {
  const payment = await payOrderInSandbox(req.params.id);
  ok(res, { payment }, "沙箱支付成功");
});

orderRoutes.post("/:id/refund", auth, async (req, res) => {
  await Order.update({ status: "refunding" }, { where: { id: req.params.id, userId: req.user.id } });
  ok(res, {}, "退款申请已提交");
});
