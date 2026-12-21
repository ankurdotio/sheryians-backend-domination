import type { Request, RequestHandler, Response } from "express";

/**
 * Forwards asynchronous handler failures to Express.
 * @param handler Async request handler.
 * @returns An Express request handler with the same request and response types.
 */
export function asyncHandler<
  Params = Request["params"],
  ResBody = unknown,
  ReqBody = unknown,
  Query = Request["query"],
>(
  handler: (
    req: Request<Params, ResBody, ReqBody, Query>,
    res: Response<ResBody>,
  ) => Promise<void>,
): RequestHandler<Params, ResBody, ReqBody, Query> {
  return (req, res, next) => {
    void handler(req, res).catch(next);
  };
}
