import { type AppErrorCode, type AppErrorDetails } from '@/types/errors';

export class AppError extends Error {
  constructor(
    readonly code: AppErrorCode,
    readonly details: AppErrorDetails = {},
  ) {
    super(code);
    this.name = 'AppError';
  }
}

export function toAppError(error: unknown): AppError {
  return error instanceof AppError ? error : new AppError('unexpected');
}
