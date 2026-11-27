import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Analytics')
@Controller('analytics')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER, UserRole.INTERVIEWER)
  @ApiOperation({ summary: 'Get dashboard statistics' })
  @ApiResponse({ status: 200, description: 'Dashboard stats retrieved successfully' })
  getDashboardStats(@Request() req: any) {
    return this.analyticsService.getDashboardStats(req.user);
  }

  @Get('pipeline')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER)
  @ApiOperation({ summary: 'Get application pipeline stages' })
  @ApiResponse({ status: 200, description: 'Pipeline data retrieved successfully' })
  getApplicationPipeline() {
    return this.analyticsService.getApplicationPipeline();
  }

  @Get('time-to-hire')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER)
  @ApiOperation({ summary: 'Get time-to-hire trend' })
  @ApiResponse({ status: 200, description: 'Time-to-hire data retrieved successfully' })
  getTimeToHireTrend(@Query('months') months?: number) {
    return this.analyticsService.getTimeToHireTrend(months || 6);
  }

  @Get('interviews')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER, UserRole.INTERVIEWER)
  @ApiOperation({ summary: 'Get interview metrics' })
  @ApiResponse({ status: 200, description: 'Interview metrics retrieved successfully' })
  getInterviewMetrics(@Request() req: any) {
    return this.analyticsService.getInterviewMetrics(req.user);
  }

  @Get('top-positions')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER)
  @ApiOperation({ summary: 'Get top job positions by applications' })
  @ApiResponse({ status: 200, description: 'Top positions retrieved successfully' })
  getTopJobPositions(@Query('limit') limit?: number) {
    return this.analyticsService.getTopJobPositions(limit || 5);
  }

  @Get('recent-activity')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER, UserRole.INTERVIEWER)
  @ApiOperation({ summary: 'Get recent activity feed' })
  @ApiResponse({ status: 200, description: 'Recent activity retrieved successfully' })
  getRecentActivity(@Query('limit') limit?: number, @Request() req?: any) {
    return this.analyticsService.getRecentActivity(limit || 10, req?.user);
  }
}
