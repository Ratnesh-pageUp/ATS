import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Delete,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Request,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { ApplicationsService } from './applications.service';
import {
  CreateApplicationDto,
  CreateDirectApplicationDto,
  QueryApplicationsDto,
  CreateNoteDto,
  UpdateNoteDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { UserRole, ApplicationStatus } from '@prisma/client';

@ApiTags('Applications')
@Controller('applications')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Post()
  @Public()
  @UseInterceptors(FileInterceptor('resume'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Submit a new application (public endpoint)' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        jobPositionId: { type: 'string' },
        candidateName: { type: 'string' },
        candidateEmail: { type: 'string' },
        candidatePhone: { type: 'string' },
        portfolioUrl: { type: 'string', nullable: true },
        yearsExperience: { type: 'number' },
        resume: {
          type: 'string',
          format: 'binary',
          description: 'Resume file (PDF, DOC, or DOCX, max 5MB)',
        },
      },
      required: ['jobPositionId', 'candidateName', 'candidateEmail', 'candidatePhone', 'yearsExperience', 'resume'],
    },
  })
  @ApiResponse({ status: 201, description: 'Application submitted successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async create(
    @Body() createDto: CreateApplicationDto,
    @UploadedFile() resume: Express.Multer.File,
  ) {
    if (!resume) {
      throw new BadRequestException('Resume file is required');
    }

    return this.applicationsService.create(createDto, resume);
  }

  @Post('direct')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER)
  @ApiBearerAuth()
  @UseInterceptors(FileInterceptor('resume'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Add a candidate directly without public job posting' })
  @ApiResponse({ status: 201, description: 'Direct application created successfully' })
  async createDirect(
    @Body() dto: CreateDirectApplicationDto,
    @UploadedFile() resume: Express.Multer.File,
    @Request() req: any,
  ) {
    const userId = req.user?.sub || req.user?.userId;
    return this.applicationsService.createDirectApplication(dto, resume, userId);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.RECRUITER, UserRole.INTERVIEWER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all applications with filters' })
  @ApiResponse({ status: 200, description: 'Applications retrieved successfully' })
  findAll(@Query() query: QueryApplicationsDto, @Request() req: any) {
    return this.applicationsService.findAll(query, req.user);
  }

  @Get('statistics')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get application statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  getStatistics() {
    return this.applicationsService.getStatistics();
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER, UserRole.INTERVIEWER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get application by ID' })
  @ApiResponse({ status: 200, description: 'Application retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Application not found' })
  findOne(@Param('id') id: string, @Request() req: any) {
    return this.applicationsService.findOne(id, req.user);
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update application status' })
  @ApiResponse({ status: 200, description: 'Status updated successfully' })
  @ApiResponse({ status: 404, description: 'Application not found' })
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: ApplicationStatus,
    @Body('reason') reason: string,
    @Request() req: any,
  ) {
    const userId = req.user?.sub || req.user?.userId;
    return this.applicationsService.updateStatus(id, status, userId, reason);
  }

  @Patch(':id/assign-reviewer')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Assign reviewer to application' })
  @ApiResponse({ status: 200, description: 'Reviewer assigned successfully' })
  @ApiResponse({ status: 404, description: 'Application or reviewer not found' })
  assignReviewer(
    @Param('id') id: string,
    @Body('reviewerId') reviewerId: string,
    @Request() req: any,
  ) {
    const userId = req.user?.sub || req.user?.userId;
    return this.applicationsService.assignReviewer(id, reviewerId, userId);
  }

  @Get(':id/resume-url')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER, UserRole.INTERVIEWER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get resume download URL' })
  @ApiResponse({ status: 200, description: 'Resume URL retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Application or resume not found' })
  async getResumeUrl(@Param('id') id: string, @Request() req: any) {
    const url = await this.applicationsService.getResumeUrl(id, req.user);
    return { url };
  }

  // Notes Endpoints
  @Post(':id/notes')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER, UserRole.INTERVIEWER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add note to application' })
  @ApiResponse({ status: 201, description: 'Note added successfully' })
  @ApiResponse({ status: 404, description: 'Application not found' })
  async addNote(
    @Param('id') id: string,
    @Body() createNoteDto: CreateNoteDto,
    @Request() req: any,
  ) {
    const userId = req.user?.sub || req.user?.userId;
    return this.applicationsService.addNote(id, userId, createNoteDto.content, req.user);
  }

  @Get(':id/notes')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER, UserRole.INTERVIEWER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all notes for an application' })
  @ApiResponse({ status: 200, description: 'Notes retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Application not found' })
  async getNotes(@Param('id') id: string, @Request() req: any) {
    return this.applicationsService.getNotes(id, req.user);
  }

  @Patch('notes/:noteId')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER, UserRole.INTERVIEWER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update note' })
  @ApiResponse({ status: 200, description: 'Note updated successfully' })
  @ApiResponse({ status: 404, description: 'Note not found' })
  async updateNote(
    @Param('noteId') noteId: string,
    @Body() updateNoteDto: UpdateNoteDto,
    @Request() req: any,
  ) {
    if (!updateNoteDto.content) {
      throw new BadRequestException('Note content is required');
    }
    const userId = req.user?.sub || req.user?.userId;
    return this.applicationsService.updateNote(noteId, updateNoteDto.content, userId);
  }

  @Delete('notes/:noteId')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER, UserRole.INTERVIEWER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete note' })
  @ApiResponse({ status: 200, description: 'Note deleted successfully' })
  @ApiResponse({ status: 404, description: 'Note not found' })
  async deleteNote(
    @Param('noteId') noteId: string,
    @Request() req: any,
  ) {
    const userId = req.user?.sub || req.user?.userId;
    return this.applicationsService.deleteNote(noteId, userId);
  }
}
