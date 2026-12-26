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
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { AdminService } from './admin.service.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { AdminGuard } from '../common/guards/admin.guard.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { UserDocument } from '../users/schemas/user.schema.js';
import { ReportReason, ReportStatus } from './schemas/report.schema.js';

@Controller('admin')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  /**
   * GET /api/admin/stats
   * Dashboard statistical summary
   */
  @Get('stats')
  async getStats() {
    return this.adminService.getDashboardStats();
  }

  /**
   * GET /api/admin/users
   * Paginated user list with filters
   */
  @Get('users')
  async getUsers(
    @Query('search') search?: string,
    @Query('role') role?: string,
    @Query('status') status?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '15',
  ) {
    return this.adminService.getUsers({
      search,
      role,
      status,
      page: parseInt(page, 10) || 1,
      limit: parseInt(limit, 10) || 15,
    });
  }

  /**
   * GET /api/admin/users/:id
   * Single user profile and reports overview
   */
  @Get('users/:id')
  async getUserDetails(@Param('id') id: string) {
    return this.adminService.getUserDetails(id);
  }

  /**
   * PATCH /api/admin/users/:id/status
   * Block/suspend/activate user
   */
  @Patch('users/:id/status')
  @HttpCode(HttpStatus.OK)
  async updateUserStatus(
    @CurrentUser() admin: UserDocument,
    @Param('id') id: string,
    @Body() body: { isBlocked?: boolean; isActive?: boolean; reason?: string },
    @Req() req: Request,
  ) {
    return this.adminService.updateUserStatus(
      admin._id,
      id,
      body,
      req.ip || '127.0.0.1',
    );
  }

  /**
   * GET /api/admin/profiles/pending
   * Profiles waiting for approval
   */
  @Get('profiles/pending')
  async getPendingProfiles(
    @Query('page') page = '1',
    @Query('limit') limit = '15',
  ) {
    return this.adminService.getPendingProfiles(
      parseInt(page, 10) || 1,
      parseInt(limit, 10) || 15,
    );
  }

  /**
   * PATCH /api/admin/profiles/:id/review
   * Approve, reject, or request changes on profile
   */
  @Patch('profiles/:id/review')
  @HttpCode(HttpStatus.OK)
  async reviewProfile(
    @CurrentUser() admin: UserDocument,
    @Param('id') id: string,
    @Body()
    body: {
      action: 'approve' | 'reject' | 'request_changes';
      notes?: string;
    },
    @Req() req: Request,
  ) {
    return this.adminService.reviewProfile(
      admin._id,
      id,
      body.action,
      body.notes,
      req.ip || '127.0.0.1',
    );
  }

  /**
   * GET /api/admin/reports
   * List user violation reports
   */
  @Get('reports')
  async getReports(
    @Query('status') status?: ReportStatus,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    return this.adminService.getReports(
      status,
      parseInt(page, 10) || 1,
      parseInt(limit, 10) || 20,
    );
  }

  /**
   * PATCH /api/admin/reports/:id
   * Resolve or dismiss report
   */
  @Patch('reports/:id')
  @HttpCode(HttpStatus.OK)
  async resolveReport(
    @CurrentUser() admin: UserDocument,
    @Param('id') id: string,
    @Body()
    body: {
      status: ReportStatus;
      adminNotes?: string;
      actionOnUser?: 'none' | 'warn' | 'suspend' | 'block';
    },
    @Req() req: Request,
  ) {
    return this.adminService.resolveReport(
      admin._id,
      id,
      body,
      req.ip || '127.0.0.1',
    );
  }

  /**
   * GET /api/admin/audit-logs
   * Admin activity history
   */
  @Get('audit-logs')
  async getAuditLogs(
    @Query('page') page = '1',
    @Query('limit') limit = '25',
  ) {
    return this.adminService.getAuditLogs(
      parseInt(page, 10) || 1,
      parseInt(limit, 10) || 25,
    );
  }
}

/**
 * Public/authenticated controller for reporting profiles
 */
@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportsController {
  constructor(private readonly adminService: AdminService) {}

  /**
   * POST /api/reports
   * Submit report against a user
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async submitReport(
    @CurrentUser() user: UserDocument,
    @Body()
    body: {
      reportedUserId: string;
      reason: ReportReason;
      details: string;
    },
  ) {
    return this.adminService.createReport(user._id, body);
  }
}
