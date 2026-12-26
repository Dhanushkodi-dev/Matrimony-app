import { ExecutionContext, Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

@Injectable()
export class AppThrottlerGuard extends ThrottlerGuard {
  override async canActivate(context: ExecutionContext): Promise<boolean> {
    // Skip rate-limiting for WebSockets as WebSocket connections do not have HTTP res.header
    if (context.getType() === 'ws') {
      return true;
    }
    return super.canActivate(context);
  }
}
