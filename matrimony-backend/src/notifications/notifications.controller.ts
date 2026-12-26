import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { NotificationsService } from './notifications.service.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { UserDocument } from '../users/schemas/user.schema.js';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  /**
   * GET /api/notifications
   * Get paginated notifications for current user
   */
  @Get()
  async getNotifications(
    @CurrentUser() user: UserDocument,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    return this.notificationsService.getUserNotifications(
      user._id,
      parseInt(page, 10) || 1,
      parseInt(limit, 10) || 20,
    );
  }

  /**
   * GET /api/notifications/unread-count
   * Get quick unread count for badge
   */
  @Get('unread-count')
  async getUnreadCount(@CurrentUser() user: UserDocument) {
    return this.notificationsService.getUnreadCount(user._id);
  }

  /**
   * PATCH /api/notifications/:id/read
   * Mark single notification as read
   */
  @Patch(':id/read')
  @HttpCode(HttpStatus.OK)
  async markRead(
    @CurrentUser() user: UserDocument,
    @Param('id') id: string,
  ) {
    return this.notificationsService.markAsRead(user._id, id);
  }

  /**
   * PATCH /api/notifications/read-all
   * Mark all notifications as read
   */
  @Patch('read-all')
  @HttpCode(HttpStatus.OK)
  async markAllRead(@CurrentUser() user: UserDocument) {
    return this.notificationsService.markAllAsRead(user._id);
  }
}
