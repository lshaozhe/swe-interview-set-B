// INTERVIEWER-ANNOTATION-START
// [BE-05 · T1 · security] Error handler returns stack traces to the client; unexpected input produces a 500 with internals.
//     Look near: res.status(err.status ?? 500).json({ error: err.message, stack: err.stack })
// INTERVIEWER-ANNOTATION-END
import type { NextFunction, Request, Response } from 'express'

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  console.error(err)
  res.status(err.status ?? 500).json({ error: err.message, stack: err.stack })
}
