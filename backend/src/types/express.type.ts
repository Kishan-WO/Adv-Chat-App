import { type Request } from 'express';

export type TypedRequest<
  TBody = unknown,
  TQuery = unknown,
  TParams = unknown,
> = Request<TParams, unknown, TBody, TQuery>;
