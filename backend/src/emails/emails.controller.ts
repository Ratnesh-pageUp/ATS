import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { EmailsService } from './emails.service';
import {
  CreateEmailTemplateDto,
  UpdateEmailTemplateDto,
  SendTestEmailDto,
  QueryEmailLogsDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Email Templates')
@Controller('email-templates')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class EmailsController {
  constructor(private readonly emailsService: EmailsService) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.RECRUITER)
  @ApiOperation({ summary: 'Get all email templates' })
  @ApiResponse({ status: 200, description: 'Email templates retrieved successfully' })
  findAll() {
    return this.emailsService.findAllTemplates();
  }

  @Get('logs')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER)
  @ApiOperation({ summary: 'Get sent email logs' })
  @ApiResponse({ status: 200, description: 'Email logs retrieved successfully' })
  getLogs(@Query() query: QueryEmailLogsDto) {
    return this.emailsService.getEmailLogs(query);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER)
  @ApiOperation({ summary: 'Get email template by ID' })
  @ApiResponse({ status: 200, description: 'Template retrieved successfully' })
  findOne(@Param('id') id: string) {
    return this.emailsService.findTemplateById(id);
  }

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create custom email template' })
  @ApiResponse({ status: 201, description: 'Template created successfully' })
  create(@Body() dto: CreateEmailTemplateDto) {
    return this.emailsService.createTemplate(dto);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER)
  @ApiOperation({ summary: 'Update email template' })
  @ApiResponse({ status: 200, description: 'Template updated successfully' })
  update(@Param('id') id: string, @Body() dto: UpdateEmailTemplateDto) {
    return this.emailsService.updateTemplate(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete custom email template' })
  @ApiResponse({ status: 200, description: 'Template deleted successfully' })
  remove(@Param('id') id: string) {
    return this.emailsService.deleteTemplate(id);
  }

  @Post('test-send')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER)
  @ApiOperation({ summary: 'Send a test email using a template' })
  @ApiResponse({ status: 200, description: 'Test email dispatched' })
  async sendTestEmail(@Body() dto: SendTestEmailDto, @Request() req: any) {
    const template = await this.emailsService.findTemplateByType(dto.templateType);
    if (!template) {
      throw new Error(`No template found for type ${dto.templateType}`);
    }

    const defaultVars: Record<string, string> = {
      candidateName: 'Jane Doe (Test)',
      jobTitle: 'Senior Full Stack Engineer',
      companyName: 'Acme Corp',
      interviewRound: 'Technical Interview',
      interviewDate: 'November 28, 2026',
      interviewTime: '10:00 AM',
      interviewMode: 'Online',
      meetingLink: 'https://meet.google.com/test-room',
      referenceNumber: 'APP-TEST-1234',
      ...(dto.variables || {}),
    };

    const subject = this.emailsService.renderText(template.subject, defaultVars);
    const body = this.emailsService.renderText(template.body, defaultVars);

    const userId = req.user?.sub || req.user?.userId;
    return this.emailsService.sendEmail({
      toEmails: [dto.toEmail],
      subject: `[TEST] ${subject}`,
      body,
      templateId: template.id,
      sentById: userId,
    });
  }
}
