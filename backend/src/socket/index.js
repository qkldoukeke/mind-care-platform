import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { ConsultationRecord } from "../models/index.js";

export const registerSocket = (io) => {
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("unauthorized"));
      socket.user = jwt.verify(token, env.jwtSecret);
      next();
    } catch (error) {
      next(error);
    }
  });

  io.on("connection", (socket) => {
    socket.on("consultation:join", ({ appointmentId }) => {
      socket.join(`appointment:${appointmentId}`);
    });

    socket.on("consultation:message", async ({ appointmentId, message }) => {
      const payload = {
        appointmentId,
        userId: socket.user.id,
        message,
        sentAt: new Date().toISOString()
      };
      io.to(`appointment:${appointmentId}`).emit("consultation:message", payload);
    });

    socket.on("webrtc:signal", ({ appointmentId, signal }) => {
      socket.to(`appointment:${appointmentId}`).emit("webrtc:signal", {
        from: socket.user.id,
        signal
      });
    });

    socket.on("consultation:end", async ({ appointmentId, transcript }) => {
      await ConsultationRecord.upsert({
        appointmentId,
        encryptedTranscript: JSON.stringify(transcript || []),
        endedAt: new Date()
      });
      io.to(`appointment:${appointmentId}`).emit("consultation:ended", { appointmentId });
    });
  });
};
