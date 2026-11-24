import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmailsService } from '../emails/emails.service';
import { CreateApplicationDto, QueryApplicationsDto } from './dto';
import { FileUploadService } from './file-upload.service';
import { ApplicationStatus, Prisma, ActivityType } from '@prisma/client';

@Injectable()
export class ApplicationsService {
  constructor(
    private prisma: PrismaService,
    private fileUploadService: FileUploadService,
    private emailsService: EmailsService,
  ) {}

  private generateReferenceNumber(): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `APP-${timestamp}-${random}`;
  }

  async create(
    createDto: CreateApplicationDto,
    resumeFile?: Express.Multer.File,
  ) {
    // Validate job position exists and is active
    const jobPosition = await this.prisma.jobPosition.findUnique({
      where: { id: createDto.jobPositionId },
    });

    if (!jobPosition) {
      throw new NotFoundException('Job position not found');
    }

    if (jobPosition.status !== 'ACTIVE') {
      throw new BadRequestException('This job position is no longer accepting applications');
    }

    // Check for duplicate application
    const existingApplication = await this.prisma.application.findFirst({
      where: {
        candidateEmail: createDto.candidateEmail,
        jobPositionId: createDto.jobPositionId,
      },
    });

    if (existingApplication) {
      throw new BadRequestException('You have already applied for this position');
    }

    const referenceNumber = this.generateReferenceNumber();

    // Create application with resume
    const application = await this.prisma.application.create({
      data: {
        referenceNumber,
        jobPositionId: createDto.jobPositionId,
        candidateName: createDto.candidateName,
        candidateEmail: createDto.candidateEmail,
        candidatePhone: createDto.candidatePhone,
        portfolioUrl: createDto.portfolioUrl,
        yearsExperience: createDto.yearsExperience,
        status: ApplicationStatus.NEW,
        resume: resumeFile
          ? {
              create: await this.fileUploadService.saveFile(resumeFile),
            }
          : undefined,
        activities: {
          create: {
            type: ActivityType.APPLICATION_SUBMITTED,
            description: `Application submitted by ${createDto.candidateName}`,
          },
        },
      },
      include: {
        jobPosition: {
          select: {
            id: true,
            title: true,
            department: true,
          },
        },
        resume: true,
      },
    });

    // Email delivery must never block or undo a successful application submission.
    try {
      await this.emailsService.notifyApplicationReceived({
        id: application.id,
        candidateName: application.candidateName,
        candidateEmail: application.candidateEmail,
        referenceNumber: application.referenceNumber,
        jobTitle: application.jobPosition.title,
      });
    } catch (error) {
      // The email service records provider failures; continue with the created application.
      console.error('Application confirmation email could not be sent:', error);
    }

    return application;
  }

  async findAll(query: QueryApplicationsDto) {
    const {
      page = 1,
      limit = 10,
      status,
      search,
      jobPositionId,
      assignedReviewerId,
      sortBy = 'submittedAt',
      sortOrder = 'desc',
    } = query;
    const skip = (page - 1) * limit;

    // Build where clause
    const where: Prisma.ApplicationWhereInput = {};

    if (status) {
      where.status = status;
    }

    if (jobPositionId) {
      where.jobPositionId = jobPositionId;
    }

    if (assignedReviewerId) {
      where.assignedReviewerId = assignedReviewerId;
    }

    if (search) {
      where.OR = [
        { candidateName: { contains: search, mode: 'insensitive' } },
        { candidateEmail: { contains: search, mode: 'insensitive' } },
        { candidatePhone: { contains: search, mode: 'insensitive' } },
        { referenceNumber: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Execute queries
    const [data, total] = await Promise.all([
      this.prisma.application.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          jobPosition: {
            select: {
              id: true,
              title: true,
              department: true,
            },
          },
          assignedReviewer: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          resume: true,
          _count: {
            select: {
              interviews: true,
              notes: true,
            },
          },
        },
      }),
      this.prisma.application.count({ where }),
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

  async findOne(id: string) {
    const application = await this.prisma.application.findUnique({
      where: { id },
      include: {
        jobPosition: true,
        assignedReviewer: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            role: true,
          },
        },
        resume: true,
        interviews: {
          include: {
            participants: {
              include: {
                user: {
                  select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                  },
                },
              },
            },
            feedbacks: {
              include: {
                reviewer: {
                  select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                    role: true,
                  },
                },
              },
            },
          },
          orderBy: { scheduledDate: 'desc' },
        },
        notes: {
          include: {
            author: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        activities: {
          include: {
            performedBy: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        statusHistory: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!application) {
      throw new NotFoundException(`Application with ID ${id} not found`);
    }

    return application;
  }

  async updateStatus(
    id: string,
    status: ApplicationStatus,
    userId?: string,
    reason?: string,
  ) {
    const application = await this.findOne(id);

    // Update application status and create activity log
    return this.prisma.application.update({
      where: { id },
      data: {
        status,
        statusHistory: {
          create: {
            fromStatus: application.status,
            toStatus: status,
            changedById: userId,
            reason,
          },
        },
        activities: {
          create: {
            type: ActivityType.STATUS_CHANGED,
            description: `Status changed from ${application.status} to ${status}`,
            performedById: userId,
            metadata: { reason },
          },
        },
      },
      include: {
        jobPosition: true,
        assignedReviewer: true,
      },
    });
  }

  async assignReviewer(applicationId: string, reviewerId: string, performedById?: string) {
    const application = await this.findOne(applicationId);

    // Verify reviewer exists and has appropriate role
    const reviewer = await this.prisma.user.findUnique({
      where: { id: reviewerId },
    });

    if (!reviewer) {
      throw new NotFoundException('Reviewer not found');
    }

    if (reviewer.status !== 'ACTIVE') {
      throw new BadRequestException('Reviewer is not active');
    }

    return this.prisma.application.update({
      where: { id: applicationId },
      data: {
        assignedReviewerId: reviewerId,
        activities: {
          create: {
            type: ActivityType.REVIEWER_ASSIGNED,
            description: `Assigned to ${reviewer.firstName} ${reviewer.lastName}`,
            performedById,
          },
        },
      },
      include: {
        jobPosition: true,
        assignedReviewer: true,
      },
    });
  }

  async getResumeUrl(applicationId: string): Promise<string> {
    const application = await this.prisma.application.findUnique({
      where: { id: applicationId },
      include: { resume: true },
    });

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    if (!application.resume) {
      throw new NotFoundException('Resume not found for this application');
    }

    return this.fileUploadService.getFileUrl(application.resume.storageKey);
  }

  async getStatistics() {
    const [
      totalApplications,
      newApplications,
      screeningApplications,
      interviewScheduled,
      selectedApplications,
      rejectedApplications,
    ] = await Promise.all([
      this.prisma.application.count(),
      this.prisma.application.count({ where: { status: ApplicationStatus.NEW } }),
      this.prisma.application.count({ where: { status: ApplicationStatus.SCREENING } }),
      this.prisma.application.count({ where: { status: ApplicationStatus.INTERVIEW_SCHEDULED } }),
      this.prisma.application.count({ where: { status: ApplicationStatus.SELECTED } }),
      this.prisma.application.count({ where: { status: ApplicationStatus.REJECTED } }),
    ]);

    return {
      total: totalApplications,
      byStatus: {
        new: newApplications,
        screening: screeningApplications,
        interviewScheduled,
        selected: selectedApplications,
        rejected: rejectedApplications,
      },
    };
  }

  // Notes Management
  async addNote(applicationId: string, authorId: string, content: string) {
    const application = await this.findOne(applicationId);

    return this.prisma.applicationNote.create({
      data: {
        applicationId,
        authorId,
        content,
      },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });
  }

  async getNotes(applicationId: string) {
    await this.findOne(applicationId); // Verify application exists

    return this.prisma.applicationNote.findMany({
      where: { applicationId },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateNote(noteId: string, content: string, userId: string) {
    const note = await this.prisma.applicationNote.findUnique({
      where: { id: noteId },
    });

    if (!note) {
      throw new NotFoundException('Note not found');
    }

    // Optional: Check if user owns the note
    if (note.authorId !== userId) {
      throw new BadRequestException('You can only edit your own notes');
    }

    return this.prisma.applicationNote.update({
      where: { id: noteId },
      data: { content },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });
  }

  async deleteNote(noteId: string, userId: string) {
    const note = await this.prisma.applicationNote.findUnique({
      where: { id: noteId },
    });

    if (!note) {
      throw new NotFoundException('Note not found');
    }

    // Optional: Check if user owns the note
    if (note.authorId !== userId) {
      throw new BadRequestException('You can only delete your own notes');
    }

    return this.prisma.applicationNote.delete({
      where: { id: noteId },
    });
  }
}
