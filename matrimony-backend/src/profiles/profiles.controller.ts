import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ProfilesService } from './profiles.service.js';
import type {
  ProfileCompletenessResult,
  ProfileFilterQuery,
} from './profiles.service.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { UserDocument } from '../users/schemas/user.schema.js';
import { Profile } from './schemas/profile.schema.js';

@Controller('profiles')
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  /**
   * GET /profiles
   * Search and filter profiles from MongoDB Atlas
   */
  @Get()
  async searchProfiles(@Query() query: ProfileFilterQuery) {
    return this.profilesService.findAll(query);
  }

  /**
   * GET /profiles/completion-tips
   * Returns profile completeness score, missing fields, and Indian-context friendly tips.
   */
  @Get('completion-tips')
  @UseGuards(JwtAuthGuard)
  async getCompletionTips(
    @CurrentUser() user: UserDocument,
  ): Promise<ProfileCompletenessResult> {
    return this.profilesService.getCompletionTips(user._id);
  }

  /**
   * GET /profiles/me
   * Return logged-in user's profile from MongoDB Atlas
   */
  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMyProfile(@CurrentUser() user: UserDocument) {
    return this.profilesService.findByUserId(user._id);
  }

  /**
   * POST /profiles
   * Create or update profile for logged-in user
   */
  @Post()
  @UseGuards(JwtAuthGuard)
  async saveMyProfile(
    @CurrentUser() user: UserDocument,
    @Body() dto: Partial<Profile>,
  ) {
    return this.profilesService.createOrUpdate(user._id, dto);
  }

  /**
   * GET /profiles/:id
   * Get single profile by ID from MongoDB Atlas
   */
  @Get(':id')
  async getProfileById(@Param('id') id: string) {
    return this.profilesService.findOne(id);
  }
}
