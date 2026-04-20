import type { NextFunction, Request, Response } from "express";

export class HttpError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.code = code;
    this.details = details;

    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (typeof (Error as any).captureStackTrace === "function") {
      (Error as any).captureStackTrace(this, HttpError);
    }
  }
}

export function createHttpError(
  status: number,
  code: string,
  message: string,
  details?: unknown,
): HttpError {
  return new HttpError(status, code, message, details);
}

function isHttpError(err: unknown): err is HttpError {
  return (
    typeof err === "object" &&
    err !== null &&
    "status" in err &&
    "code" in err &&
    "message" in err
  );
}

/**
 * Centralized JSON error handler.
 *
 * Responds with:
 *   { error: { code, message, details? } }
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
) {
  // If headers are already sent, delegate to default Express handler.
  if (res.headersSent) {
    return;
  }

  const status = isHttpError(err) && typeof err.status === "number" ? err.status : 500;
  const code = isHttpError(err) && typeof err.code === "string" ? err.code : "INTERNAL_SERVER_ERROR";
  const message =
    isHttpError(err) && typeof err.message === "string" && err.message.length > 0
      ? err.message
      : "Internal Server Error";

  const payload: { error: { code: string; message: string; details?: unknown } } = {
    error: { code, message },
  };

  if (isHttpError(err) && "details" in err && err.details !== undefined) {
    payload.error.details = err.details;
  }

  res.status(status).json(payload);
}
