import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ShortlistsService } from './shortlists.service.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { UserDocument } from '../users/schemas/user.schema.js';

@Controller('shortlists')
@UseGuards(JwtAuthGuard)
export class ShortlistsController {
  constructor(private readonly shortlistsService: ShortlistsService) {}

  /**
   * GET /api/shortlists
   * Get user's saved/shortlisted profiles
   */
  @Get()
  async getMyShortlists(
    @CurrentUser() user: UserDocument,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    return this.shortlistsService.getMyShortlists(
      user._id,
      parseInt(page, 10) || 1,
      parseInt(limit, 10) || 10,
    );
  }

  /**
   * GET /api/shortlists/check/:profileId
   * Check if profile is shortlisted
   */
  @Get('check/:profileId')
  async checkShortlist(
    @CurrentUser() user: UserDocument,
    @Param('profileId') profileId: string,
  ) {
    return this.shortlistsService.isShortlisted(user._id, profileId);
  }

  /**
   * POST /api/shortlists/:profileId
   * Add a profile to user's shortlist
   */
  @Post(':profileId')
  @HttpCode(HttpStatus.CREATED)
  async addToShortlist(
    @CurrentUser() user: UserDocument,
    @Param('profileId') profileId: string,
    @Body('notes') notes?: string,
  ) {
    return this.shortlistsService.addToShortlist(user._id, profileId, notes);
  }

  /**
   * DELETE /api/shortlists/:profileId
   * Remove a profile from shortlist
   */
  @Delete(':profileId')
  @HttpCode(HttpStatus.OK)
  async removeFromShortlist(
    @CurrentUser() user: UserDocument,
    @Param('profileId') profileId: string,
  ) {
    return this.shortlistsService.removeFromShortlist(user._id, profileId);
  }
}
