import { Controller, Get, UseGuards } from '@nestjs/common';
import { DashboardService, DashboardSummaryResponse } from './dashboard.service.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { UserDocument } from '../users/schemas/user.schema.js';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  /**
   * GET /api/dashboard/summary
   * Returns aggregated dashboard KPIs, profile completeness, weekly analytics, and recommended matches.
   */
  @Get('summary')
  async getSummary(
    @CurrentUser() user: UserDocument,
  ): Promise<DashboardSummaryResponse> {
    return this.dashboardService.getSummary(user._id);
  }
}
