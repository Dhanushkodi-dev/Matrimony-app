import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { MessagesService } from './messages.service.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { UserDocument } from '../users/schemas/user.schema.js';

@Controller('messages')
@UseGuards(JwtAuthGuard)
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  /**
   * POST /api/messages/start/:targetUserId
   * Initialize or get match conversation between two members
   */
  @Post('start/:targetUserId')
  @HttpCode(HttpStatus.OK)
  async startConversation(
    @CurrentUser() user: UserDocument,
    @Param('targetUserId') targetUserId: string,
  ) {
    const match = await this.messagesService.startDirectMatch(user._id, targetUserId);
    return {
      matchId: match._id.toString(),
      matchedAt: match.matchedAt,
    };
  }

  /**
   * GET /api/messages/conversations
   * Get all conversations with latest message & unread counter
   */
  @Get('conversations')
  async getConversations(@CurrentUser() user: UserDocument) {
    return this.messagesService.getUserConversations(user._id);
  }

  /**
   * GET /api/messages/:matchId
   * Get message history for a match
   */
  @Get(':matchId')
  async getMessages(
    @CurrentUser() user: UserDocument,
    @Param('matchId') matchId: string,
    @Query('limit') limit = '100',
  ) {
    return this.messagesService.getMessagesByMatch(
      user._id,
      matchId,
      parseInt(limit, 10) || 100,
    );
  }

  /**
   * POST /api/messages/:matchId
   * Send and persist message via HTTP fallback
   */
  @Post(':matchId')
  @HttpCode(HttpStatus.CREATED)
  async sendMessage(
    @CurrentUser() user: UserDocument,
    @Param('matchId') matchId: string,
    @Body('content') content: string,
  ) {
    return this.messagesService.sendMessage(user._id, matchId, content);
  }

  /**
   * PATCH /api/messages/:matchId/read
   * Mark all messages in a conversation as read
   */
  @Patch(':matchId/read')
  @HttpCode(HttpStatus.OK)
  async markRead(
    @CurrentUser() user: UserDocument,
    @Param('matchId') matchId: string,
  ) {
    return this.messagesService.markMessagesAsRead(user._id, matchId);
  }
}
