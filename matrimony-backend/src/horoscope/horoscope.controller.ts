import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { HoroscopeService, HoroscopeUpdateDto } from './horoscope.service.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { OptionalJwtGuard } from '../common/guards/optional-jwt.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { UserDocument } from '../users/schemas/user.schema.js';

@Controller('horoscope')
export class HoroscopeController {
  constructor(private readonly horoscopeService: HoroscopeService) {}

  /**
   * GET /api/horoscope/master-data
   * Returns list of Nakshatras and Rashis
   */
  @Get('master-data')
  getMasterData() {
    return this.horoscopeService.getMasterData();
  }

  /**
   * GET /api/horoscope/me
   * Get authenticated user's horoscope
   */
  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMyHoroscope(@CurrentUser() user: UserDocument) {
    return this.horoscopeService.getMyHoroscope(user._id);
  }

  /**
   * POST /api/horoscope/me
   * Update authenticated user's horoscope
   */
  @Post('me')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async updateMyHoroscope(
    @CurrentUser() user: UserDocument,
    @Body() dto: HoroscopeUpdateDto,
  ) {
    return this.horoscopeService.updateMyHoroscope(user._id, dto);
  }

  /**
   * POST /api/horoscope/match/:targetProfileId
   * Match current user with target profile
   */
  @Post('match/:targetProfileId')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async matchWithProfile(
    @CurrentUser() user: UserDocument,
    @Param('targetProfileId') targetProfileId: string,
  ) {
    return this.horoscopeService.matchProfiles(user._id, targetProfileId);
  }

  /**
   * POST /api/horoscope/calculate
   * Public or authenticated custom Porutham calculator
   */
  @Post('calculate')
  @UseGuards(OptionalJwtGuard)
  @HttpCode(HttpStatus.OK)
  calculateMatch(
    @Body()
    body: {
      brideNakshatra: string;
      groomNakshatra: string;
      brideRashi?: string;
      groomRashi?: string;
    },
  ) {
    return this.horoscopeService.matchCustom(
      body.brideNakshatra,
      body.groomNakshatra,
      body.brideRashi,
      body.groomRashi,
    );
  }
}
