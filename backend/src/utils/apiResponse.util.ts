export interface ApiResponseType<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data: T;
  meta?: Record<string, unknown>;
}

export const apiResponse = <T>(
  statusCode: number,
  data: T,
  message = 'Success',
  meta?: Record<string, unknown>,
): ApiResponseType<T> => ({
  statusCode,
  success: statusCode < 400,
  message,
  data,
  meta,
});
