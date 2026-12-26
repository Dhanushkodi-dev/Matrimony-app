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
import { InterestsService } from './interests.service.js';
import { InterestStatus } from './schemas/interest.schema.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { UserDocument } from '../users/schemas/user.schema.js';

@Controller('interests')
@UseGuards(JwtAuthGuard)
export class InterestsController {
  constructor(private readonly interestsService: InterestsService) {}

  /**
   * POST /api/interests
   * Send interest to a user
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async sendInterest(
    @CurrentUser() user: UserDocument,
    @Body('toUserId') toUserId: string,
    @Body('message') message?: string,
  ) {
    return this.interestsService.sendInterest(user._id, toUserId, message);
  }

  /**
   * GET /api/interests/sent
   * View sent interests
   */
  @Get('sent')
  async getSentInterests(
    @CurrentUser() user: UserDocument,
    @Query('status') status?: InterestStatus,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    return this.interestsService.getSentInterests(
      user._id,
      status,
      parseInt(page, 10) || 1,
      parseInt(limit, 10) || 10,
    );
  }

  /**
   * GET /api/interests/received
   * View received interests
   */
  @Get('received')
  async getReceivedInterests(
    @CurrentUser() user: UserDocument,
    @Query('status') status?: InterestStatus,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    return this.interestsService.getReceivedInterests(
      user._id,
      status,
      parseInt(page, 10) || 1,
      parseInt(limit, 10) || 10,
    );
  }

  /**
   * GET /api/interests/status/:targetUserId
   * Check status between current user and a target
   */
  @Get('status/:targetUserId')
  async getStatusBetween(
    @CurrentUser() user: UserDocument,
    @Param('targetUserId') targetUserId: string,
  ) {
    return this.interestsService.getInterestStatusBetween(user._id, targetUserId);
  }

  /**
   * PATCH /api/interests/:id
   * Accept, decline, or withdraw an interest
   */
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async respondToInterest(
    @CurrentUser() user: UserDocument,
    @Param('id') id: string,
    @Body('action') action: 'accept' | 'decline' | 'withdraw',
  ) {
    return this.interestsService.respondToInterest(user._id, id, action);
  }
}
