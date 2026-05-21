export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode = 400,
    public readonly code = 'BAD_REQUEST'
  ) {
    super(message);
  }
}

export const unauthorized = () => new AppError('Authentication required', 401, 'UNAUTHORIZED');
export const forbidden = () => new AppError('Insufficient permissions', 403, 'FORBIDDEN');
export const notFound = (resource: string) => new AppError(`${resource} not found`, 404, 'NOT_FOUND');
