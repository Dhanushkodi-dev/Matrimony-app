import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

@Injectable()
export class PremiumGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Access denied: Authentication required');
    }

    const isPremium = Boolean(user.isPremium);
    const hasValidExpiry =
      user.premiumExpiry && new Date(user.premiumExpiry).getTime() > Date.now();

    if (!isPremium || !hasValidExpiry) {
      throw new ForbiddenException(
        'Access denied: Premium membership required. Please upgrade your plan to access this feature.',
      );
    }

    return true;
  }
}
