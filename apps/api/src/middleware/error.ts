import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { respond } from '../utils/api.js';
export const notFound: RequestHandler = (_req, res) => respond(res, 404, 'Resource not found');
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (error instanceof ZodError) return respond(res, 422, 'Validation failed', error.flatten());
  if ((error as { name?: string }).name === 'CastError')
    return respond(res, 400, 'Invalid ID format');
  if ((error as { code?: number }).code === 11000)
    return respond(res, 409, 'A record with that value already exists');
  const status = (error as { status?: number }).status ?? 500;
  if (status === 500) {
    req.log?.error(error);
    return respond(res, 500, 'Internal Server Error');
  }
  return respond(res, status, (error as Error).message);
};
