import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateEmailTemplateDto,
  UpdateEmailTemplateDto,
  QueryEmailLogsDto,
} from './dto';
import {
  EmailStatus,
  EmailTemplateType,
  ActivityType,
} from '@prisma/client';
import { Resend } from 'resend';

@Injectable()
export class EmailsService {
  private readonly logger = new Logger(EmailsService.name);
  private resend: Resend | null = null;
  private readonly emailFrom: string;
  private readonly companyName: string;

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {
    const apiKey = this.configService.get<string>('RESEND_API_KEY');
    if (apiKey && apiKey.trim() !== '') {
      try {
        this.resend = new Resend(apiKey);
        this.logger.log('Resend email provider initialized successfully.');
      } catch (err) {
        this.logger.warn('Failed to initialize Resend, falling back to simulated email logs.');
      }
    } else {
      this.logger.log('No RESEND_API_KEY provided; operating in simulation mode (emails recorded to database logs).');
    }

    const fromAddress = this.configService.get<string>('EMAIL_FROM', 'recruitment@company.com');
    const fromName = this.configService.get<string>('EMAIL_FROM_NAME', 'Recruitment Team');
    // Resend accepts the standard `Display Name <address>` sender format.
    this.emailFrom = `${fromName} <${fromAddress}>`;
    this.companyName = this.configService.get<string>('COMPANY_NAME', 'Our Company');
  }

  // ==================== Template Rendering ====================

  renderText(text: string, variables: Record<string, string>): string {
    return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key) => {
      return variables[key] !== undefined ? variables[key] : `{{${key}}}`;
    });
  }

  // ==================== Template CRUD ====================

  async findAllTemplates() {
    return this.prisma.emailTemplate.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findTemplateById(id: string) {
    const template = await this.prisma.emailTemplate.findUnique({
      where: { id },
    });
    if (!template) {
      throw new NotFoundException(`Email template with ID ${id} not found`);
    }
    return template;
  }

  async findTemplateByType(type: EmailTemplateType) {
    return this.prisma.emailTemplate.findUnique({
      where: { type },
    });
  }

  async createTemplate(dto: CreateEmailTemplateDto) {
    return this.prisma.emailTemplate.create({
      data: dto,
    });
  }

  async updateTemplate(id: string, dto: UpdateEmailTemplateDto) {
    await this.findTemplateById(id);
    return this.prisma.emailTemplate.update({
      where: { id },
      data: dto,
    });
  }

  async deleteTemplate(id: string) {
    const template = await this.findTemplateById(id);
    if (template.isDefault) {
      throw new Error('Default system templates cannot be deleted');
    }
    return this.prisma.emailTemplate.delete({
      where: { id },
    });
  }

  // ==================== Core Email Sending & Logging ====================

  async sendEmail(options: {
    toEmails: string[];
    subject: string;
    body: string;
    templateId?: string;
    sentById?: string;
    applicationId?: string;
  }) {
    const { toEmails, subject, body, templateId, sentById, applicationId } = options;

    let emailStatus: EmailStatus = EmailStatus.SENT;
    let errorMessage: string | null = null;

    if (this.resend) {
      try {
        await this.resend.emails.send({
          from: this.emailFrom,
          to: toEmails,
          subject,
          text: body,
          html: `<div style="font-family: sans-serif; line-height: 1.6; white-space: pre-wrap;">${body}</div>`,
        });
        this.logger.log(`Email dispatched via Resend to ${toEmails.join(', ')}: "${subject}"`);
      } catch (err: any) {
        this.logger.error(`Resend dispatch failed: ${err.message}`);
        emailStatus = EmailStatus.FAILED;
        errorMessage = err.message || 'Unknown provider error';
      }
    } else {
      // Simulation mode
      this.logger.log(`[SIMULATED EMAIL SENT]
To: ${toEmails.join(', ')}
Subject: ${subject}
Content:
${body}`);
    }

    // Record in email_logs
    const log = await this.prisma.emailLog.create({
      data: {
        templateId,
        toEmails,
        subject,
        body,
        status: emailStatus,
        errorMessage,
        sentById,
        sentAt: new Date(),
      },
    });

    // If an applicationId was passed, log an activity
    if (applicationId) {
      await this.prisma.applicationActivity.create({
        data: {
          applicationId,
          type: ActivityType.EMAIL_SENT,
          description: `Email sent: "${subject}" to ${toEmails.join(', ')}`,
          performedById: sentById,
          metadata: {
            emailLogId: log.id,
            subject,
          },
        },
      });
    }

    return log;
  }

  // ==================== Automated Trigger Helpers ====================

  async notifyApplicationReceived(application: {
    id: string;
    candidateName: string;
    candidateEmail: string;
    referenceNumber: string;
    jobTitle?: string;
  }) {
    const template = await this.findTemplateByType(EmailTemplateType.APPLICATION_RECEIVED);
    if (!template || !template.isActive) return null;

    const vars: Record<string, string> = {
      candidateName: application.candidateName,
      jobTitle: application.jobTitle || 'Role',
      companyName: this.companyName,
      referenceNumber: application.referenceNumber,
    };

    const subject = this.renderText(template.subject, vars);
    const body = this.renderText(template.body, vars);

    return this.sendEmail({
      toEmails: [application.candidateEmail],
      subject,
      body,
      templateId: template.id,
      applicationId: application.id,
    });
  }

  async notifyInterviewInvitation(options: {
    applicationId: string;
    candidateName: string;
    candidateEmail: string;
    jobTitle: string;
    round: string;
    interviewDate: string;
    interviewTime: string;
    interviewMode: string;
    meetingUrl?: string;
    location?: string;
    sentById?: string;
  }) {
    const template = await this.findTemplateByType(EmailTemplateType.INTERVIEW_INVITATION);
    if (!template || !template.isActive) return null;

    const vars: Record<string, string> = {
      candidateName: options.candidateName,
      jobTitle: options.jobTitle,
      companyName: this.companyName,
      interviewRound: options.round,
      interviewDate: options.interviewDate,
      interviewTime: options.interviewTime,
      interviewMode: options.interviewMode,
      meetingLink: options.meetingUrl || '',
      interviewLocation: options.location || '',
    };

    const subject = this.renderText(template.subject, vars);
    const body = this.renderText(template.body, vars);

    return this.sendEmail({
      toEmails: [options.candidateEmail],
      subject,
      body,
      templateId: template.id,
      applicationId: options.applicationId,
      sentById: options.sentById,
    });
  }

  async notifyInterviewCancelled(options: {
    applicationId: string;
    candidateName: string;
    candidateEmail: string;
    jobTitle: string;
    interviewDate: string;
    reason?: string;
    sentById?: string;
  }) {
    const template = await this.findTemplateByType(EmailTemplateType.INTERVIEW_CANCELLED);
    if (!template || !template.isActive) return null;

    const vars: Record<string, string> = {
      candidateName: options.candidateName,
      jobTitle: options.jobTitle,
      companyName: this.companyName,
      interviewDate: options.interviewDate,
      cancellationReason: options.reason || 'Scheduling conflict',
    };

    const subject = this.renderText(template.subject, vars);
    const body = this.renderText(template.body, vars);

    return this.sendEmail({
      toEmails: [options.candidateEmail],
      subject,
      body,
      templateId: template.id,
      applicationId: options.applicationId,
      sentById: options.sentById,
    });
  }

  async notifyApplicationRejected(options: {
    applicationId: string;
    candidateName: string;
    candidateEmail: string;
    jobTitle: string;
    reason?: string;
    sentById?: string;
  }) {
    const template = await this.findTemplateByType(EmailTemplateType.APPLICATION_REJECTED);
    if (!template || !template.isActive) return null;

    const vars: Record<string, string> = {
      candidateName: options.candidateName,
      jobTitle: options.jobTitle,
      companyName: this.companyName,
      reason: options.reason || '',
    };

    const subject = this.renderText(template.subject, vars);
    const body = this.renderText(template.body, vars);

    return this.sendEmail({
      toEmails: [options.candidateEmail],
      subject,
      body,
      templateId: template.id,
      applicationId: options.applicationId,
      sentById: options.sentById,
    });
  }

  // ==================== Email Logs ====================

  async getEmailLogs(query: QueryEmailLogsDto) {
    const { status, page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (status) {
      where.status = status;
    }

    const [data, total] = await Promise.all([
      this.prisma.emailLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          template: {
            select: {
              id: true,
              name: true,
              type: true,
            },
          },
          sentBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      }),
      this.prisma.emailLog.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
