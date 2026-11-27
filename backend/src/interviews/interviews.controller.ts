import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { InterviewsService } from './interviews.service';
import {
  CreateInterviewDto,
  UpdateInterviewDto,
  QueryInterviewsDto,
  SubmitFeedbackDto,
  RescheduleInterviewDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole, InterviewStatus } from '@prisma/client';

@ApiTags('Interviews')
@Controller('interviews')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class InterviewsController {
  constructor(private readonly interviewsService: InterviewsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.RECRUITER)
  @ApiOperation({ summary: 'Schedule a new interview' })
  @ApiResponse({ status: 201, description: 'Interview scheduled successfully' })
  create(@Body() createDto: CreateInterviewDto, @Request() req: any) {
    const userId = req.user?.sub || req.user?.userId;
    return this.interviewsService.create(createDto, userId);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.RECRUITER, UserRole.INTERVIEWER)
  @ApiOperation({ summary: 'Get all interviews with filters' })
  @ApiResponse({ status: 200, description: 'Interviews retrieved successfully' })
  findAll(@Query() query: QueryInterviewsDto, @Request() req: any) {
    return this.interviewsService.findAll(query, req.user);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER, UserRole.INTERVIEWER)
  @ApiOperation({ summary: 'Get interview details by ID' })
  @ApiResponse({ status: 200, description: 'Interview retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Interview not found' })
  findOne(@Param('id') id: string, @Request() req: any) {
    return this.interviewsService.findOne(id, req.user);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER)
  @ApiOperation({ summary: 'Update interview details or reschedule' })
  @ApiResponse({ status: 200, description: 'Interview updated successfully' })
  @ApiResponse({ status: 404, description: 'Interview not found' })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateInterviewDto,
    @Request() req: any,
  ) {
    const userId = req.user?.sub || req.user?.userId;
    return this.interviewsService.update(id, updateDto, userId);
  }

  @Patch(':id/reschedule')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER)
  @ApiOperation({ summary: 'Reschedule an interview' })
  @ApiResponse({ status: 200, description: 'Interview rescheduled successfully' })
  @ApiResponse({ status: 404, description: 'Interview not found' })
  reschedule(
    @Param('id') id: string,
    @Body() dto: RescheduleInterviewDto,
    @Request() req: any,
  ) {
    const userId = req.user?.sub || req.user?.userId;
    return this.interviewsService.reschedule(id, dto, userId);
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER, UserRole.INTERVIEWER)
  @ApiOperation({ summary: 'Update interview status (Complete, Cancel, etc.)' })
  @ApiResponse({ status: 200, description: 'Status updated successfully' })
  @ApiResponse({ status: 404, description: 'Interview not found' })
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: InterviewStatus,
    @Body('reason') reason: string,
    @Request() req: any,
  ) {
    const userId = req.user?.sub || req.user?.userId;
    return this.interviewsService.updateStatus(id, status, reason, userId);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER)
  @ApiOperation({ summary: 'Delete interview' })
  @ApiResponse({ status: 200, description: 'Interview deleted successfully' })
  @ApiResponse({ status: 404, description: 'Interview not found' })
  remove(@Param('id') id: string) {
    return this.interviewsService.remove(id);
  }

  // ==================== Feedback Endpoints ====================

  @Post(':id/feedback')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER, UserRole.INTERVIEWER)
  @ApiOperation({ summary: 'Submit evaluation feedback for an interview' })
  @ApiResponse({ status: 201, description: 'Feedback submitted successfully' })
  @ApiResponse({ status: 404, description: 'Interview not found' })
  submitFeedback(
    @Param('id') id: string,
    @Body() dto: SubmitFeedbackDto,
    @Request() req: any,
  ) {
    const userId = req.user?.sub || req.user?.userId;
    return this.interviewsService.submitFeedback(id, userId, dto);
  }

  @Get(':id/feedback')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER, UserRole.INTERVIEWER)
  @ApiOperation({ summary: 'Get all feedback records for an interview' })
  @ApiResponse({ status: 200, description: 'Feedback records retrieved' })
  getFeedback(@Param('id') id: string) {
    return this.interviewsService.getFeedback(id);
  }

  @Get(':id/feedback/summary')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER, UserRole.INTERVIEWER)
  @ApiOperation({ summary: 'Get aggregated feedback ratings & recommendations' })
  @ApiResponse({ status: 200, description: 'Feedback summary retrieved' })
  getFeedbackSummary(@Param('id') id: string) {
    return this.interviewsService.getFeedbackSummary(id);
  }
}
