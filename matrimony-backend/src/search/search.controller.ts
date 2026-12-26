import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { SearchService, AdvancedSearchQuery } from './search.service.js';
import { OptionalJwtGuard } from '../common/guards/optional-jwt.guard.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { UserDocument } from '../users/schemas/user.schema.js';

@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) { }

  /**
   * GET /api/search
   * Search profiles with multi-filtering, sorting, and pagination
   */
  @Get()
  @UseGuards(OptionalJwtGuard)
  async search(@Query() query: AdvancedSearchQuery) {
    return this.searchService.search(query);
  }

  /**
   * GET /api/search/recommended
   * Get personalized recommendations matching partner preferences
   */
  @Get('recommended')
  @UseGuards(JwtAuthGuard)
  async getRecommended(
    @CurrentUser() user: UserDocument,
    @Query('limit') limit = '8',
  ) {
    return this.searchService.getRecommendedProfiles(
      user._id,
      parseInt(limit, 10) || 8,
    );
  }
}
