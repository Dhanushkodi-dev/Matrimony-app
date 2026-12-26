import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction): void {
    const startTime = Date.now();
    const { method, originalUrl, baseUrl } = req;
    const path = originalUrl || baseUrl || req.url;

    res.on('finish', () => {
      const responseTime = Date.now() - startTime;
      const { statusCode } = res;
      const user = (req as any).user;
      const userId = user?._id || user?.id || user?.sub || null;

      const userLog = userId ? `[User: ${userId}]` : '[Unauthenticated]';
      const logMessage = `${method} ${path} ${statusCode} - ${responseTime}ms ${userLog}`;

      if (statusCode >= 500) {
        this.logger.error(logMessage);
      } else if (statusCode >= 400) {
        this.logger.warn(logMessage);
      } else {
        this.logger.log(logMessage);
      }
    });

    next();
  }
}
