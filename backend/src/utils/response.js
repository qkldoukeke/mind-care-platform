export const ok = (res, data = {}, message = "success") => {
  return res.json({ code: 200, message, data });
};

export class AppError extends Error {
  constructor(code, message, status = code) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export const fail = (code, message, status = code) => {
  throw new AppError(code, message, status);
};
