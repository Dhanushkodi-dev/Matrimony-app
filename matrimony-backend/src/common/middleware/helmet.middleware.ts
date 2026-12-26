import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import helmet from 'helmet';

@Injectable()
export class HelmetMiddleware implements NestMiddleware {
  private readonly helmetHandler = helmet();

  use(req: Request, res: Response, next: NextFunction): void {
    this.helmetHandler(req, res, next);
  }
}
