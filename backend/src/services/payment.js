import { Payment, Order, Appointment } from "../models/index.js";

export const payOrderInSandbox = async (orderId) => {
  const order = await Order.findByPk(orderId);
  if (!order) return null;

  const payment = await Payment.create({
    orderId: order.id,
    provider: "sandbox",
    tradeNo: `sandbox_${Date.now()}_${order.id}`,
    amount: order.amount,
    status: "success",
    paidAt: new Date(),
    payload: { sandbox: true }
  });

  order.status = "paid";
  await order.save();

  if (order.type === "appointment") {
    await Appointment.update({ status: "scheduled" }, { where: { id: order.targetId } });
  }

  return payment;
};
