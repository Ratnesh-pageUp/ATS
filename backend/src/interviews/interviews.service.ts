import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmailsService } from '../emails/emails.service';
import {
  CreateInterviewDto,
  UpdateInterviewDto,
  QueryInterviewsDto,
  SubmitFeedbackDto,
  RescheduleInterviewDto,
} from './dto';
import { ActivityType, ApplicationStatus, InterviewStatus, Prisma } from '@prisma/client';

@Injectable()
export class InterviewsService {
  constructor(
    private prisma: PrismaService,
    private emailsService: EmailsService,
  ) {}

  async create(createDto: CreateInterviewDto, userId: string) {
    const { interviewerIds, scheduledDate, scheduledTime, endTime, ...rest } = createDto;

    // Verify application exists
    const application = await this.prisma.application.findUnique({
      where: { id: createDto.applicationId },
      include: { jobPosition: true },
    });

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    const scheduledDateObj = scheduledDate ? new Date(scheduledDate) : null;
    const scheduledTimeObj = scheduledTime ? new Date(scheduledTime) : null;
    const endTimeObj = endTime ? new Date(endTime) : null;

    // Create interview with participants
    const interview = await this.prisma.interview.create({
      data: {
        ...rest,
        scheduledDate: scheduledDateObj,
        scheduledTime: scheduledTimeObj,
        endTime: endTimeObj,
        createdById: userId,
        status: rest.status || InterviewStatus.SCHEDULED,
        participants: interviewerIds && interviewerIds.length > 0
          ? {
              create: interviewerIds.map((uId) => ({
                userId: uId,
                role: 'INTERVIEWER',
              })),
            }
          : undefined,
      },
      include: {
        application: {
          include: {
            jobPosition: true,
          },
        },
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
      },
    });

    // Update application status to INTERVIEW_SCHEDULED if it is NEW or SCREENING
    if (
      application.status === ApplicationStatus.NEW ||
      application.status === ApplicationStatus.SCREENING
    ) {
      await this.prisma.application.update({
        where: { id: application.id },
        data: {
          status: ApplicationStatus.INTERVIEW_SCHEDULED,
          statusHistory: {
            create: {
              fromStatus: application.status,
              toStatus: ApplicationStatus.INTERVIEW_SCHEDULED,
              changedById: userId,
              reason: `Interview scheduled: ${createDto.round}`,
            },
          },
        },
      });
    }

    // Auto-log activity
    await this.prisma.applicationActivity.create({
      data: {
        applicationId: application.id,
        type: ActivityType.INTERVIEW_SCHEDULED,
        description: `Interview scheduled (${createDto.round}) for ${
          scheduledDateObj ? scheduledDateObj.toLocaleDateString() : 'TBD'
        }`,
        performedById: userId,
        metadata: {
          interviewId: interview.id,
          round: createDto.round,
          mode: createDto.mode,
        },
      },
    });

    // An email-provider failure must not prevent an interview from being scheduled.
    try {
      await this.emailsService.notifyInterviewInvitation({
        applicationId: application.id,
        candidateName: application.candidateName,
        candidateEmail: application.candidateEmail,
        jobTitle: application.jobPosition.title,
        round: createDto.round,
        interviewDate: scheduledDateObj ? scheduledDateObj.toLocaleDateString() : 'TBD',
        interviewTime: scheduledTimeObj ? scheduledTimeObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'TBD',
        interviewMode: createDto.mode || 'ONLINE',
        meetingUrl: createDto.meetingUrl,
        location: createDto.location,
        sentById: userId,
      });
    } catch (error) {
      console.error('Interview invitation email could not be sent:', error);
    }

    return interview;
  }

  async findAll(query: QueryInterviewsDto, currentUser?: any) {
    const {
      status,
      applicationId,
      timeframe = 'all',
      interviewerId,
      page = 1,
      limit = 20,
    } = query;

    const skip = (page - 1) * limit;
    const where: Prisma.InterviewWhereInput = {};

    if (currentUser?.role === 'INTERVIEWER') {
      const currentUserId = currentUser.id || currentUser.userId || currentUser.sub;
      where.participants = {
        some: {
          userId: currentUserId,
        },
      };
    } else if (interviewerId) {
      where.participants = {
        some: {
          userId: interviewerId,
        },
      };
    }

    // Handle timeframe filters
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    if (timeframe === 'today') {
      where.scheduledDate = {
        gte: startOfToday,
        lte: endOfToday,
      };
    } else if (timeframe === 'upcoming') {
      where.scheduledDate = {
        gte: startOfToday,
      };
      if (!status) {
        where.status = {
          in: [InterviewStatus.SCHEDULED, InterviewStatus.RESCHEDULED],
        };
      }
    } else if (timeframe === 'completed') {
      where.status = InterviewStatus.COMPLETED;
    }

    const [data, total] = await Promise.all([
      this.prisma.interview.findMany({
        where,
        skip,
        take: limit,
        orderBy: { scheduledDate: 'asc' },
        include: {
          application: {
            select: {
              id: true,
              candidateName: true,
              candidateEmail: true,
              candidatePhone: true,
              status: true,
              referenceNumber: true,
              jobPosition: {
                select: {
                  id: true,
                  title: true,
                  department: true,
                },
              },
            },
          },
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
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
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
      }),
      this.prisma.interview.count({ where }),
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

  async findOne(id: string, currentUser?: any) {
    const interview = await this.prisma.interview.findUnique({
      where: { id },
      include: {
        application: {
          include: {
            jobPosition: true,
          },
        },
        participants: {
          include: {
            user: {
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
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        feedbacks: {
          include: {
            reviewer: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });

    if (!interview) {
      throw new NotFoundException(`Interview with ID ${id} not found`);
    }

    if (currentUser?.role === 'INTERVIEWER') {
      const currentUserId = currentUser.id || currentUser.userId || currentUser.sub;
      const isParticipant = interview.participants.some(
        (p) => p.userId === currentUserId,
      );

      if (!isParticipant) {
        throw new ForbiddenException('You do not have access to this interview');
      }
    }

    return interview;
  }

  async update(id: string, updateDto: UpdateInterviewDto, userId: string) {
    const existing = await this.findOne(id);
    const { interviewerIds, scheduledDate, scheduledTime, endTime, ...rest } = updateDto;

    const data: Prisma.InterviewUpdateInput = {
      ...rest,
    };

    if (scheduledDate) {
      data.scheduledDate = new Date(scheduledDate);
    }
    if (scheduledTime) {
      data.scheduledTime = new Date(scheduledTime);
    }
    if (endTime) {
      data.endTime = new Date(endTime);
    }

    // Update participants if provided
    if (interviewerIds) {
      await this.prisma.interviewParticipant.deleteMany({
        where: { interviewId: id },
      });

      if (interviewerIds.length > 0) {
        data.participants = {
          create: interviewerIds.map((uId) => ({
            userId: uId,
            role: 'INTERVIEWER',
          })),
        };
      }
    }

    const updated = await this.prisma.interview.update({
      where: { id },
      data,
      include: {
        application: true,
        participants: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });

    // If date changed, record activity
    if (
      scheduledDate &&
      existing.scheduledDate?.toISOString() !== new Date(scheduledDate).toISOString()
    ) {
      await this.prisma.applicationActivity.create({
        data: {
          applicationId: existing.applicationId,
          type: ActivityType.INTERVIEW_RESCHEDULED,
          description: `Interview rescheduled to ${new Date(scheduledDate).toLocaleDateString()}`,
          performedById: userId,
        },
      });
    }

    return updated;
  }

  async updateStatus(
    id: string,
    status: InterviewStatus,
    reason?: string,
    userId?: string,
  ) {
    const interview = await this.findOne(id);

    const updated = await this.prisma.interview.update({
      where: { id },
      data: {
        status,
        cancellationReason: status === InterviewStatus.CANCELLED ? reason : undefined,
      },
      include: {
        application: true,
        participants: true,
      },
    });

    // Record activity on status change
    let actType: ActivityType = ActivityType.STATUS_CHANGED;
    let desc = `Interview marked as ${status}`;

    if (status === InterviewStatus.CANCELLED) {
      actType = ActivityType.INTERVIEW_CANCELLED;
      desc = `Interview cancelled: ${reason || 'No reason provided'}`;
    }

    await this.prisma.applicationActivity.create({
      data: {
        applicationId: interview.applicationId,
        type: actType,
        description: desc,
        performedById: userId,
        metadata: {
          interviewId: id,
          status,
          reason,
        },
      },
    });

    if (status === InterviewStatus.CANCELLED) {
      try {
        await this.emailsService.notifyInterviewCancelled({
          applicationId: interview.applicationId,
          candidateName: interview.application.candidateName,
          candidateEmail: interview.application.candidateEmail,
          jobTitle: interview.application.jobPosition.title,
          interviewDate: interview.scheduledDate
            ? interview.scheduledDate.toLocaleDateString()
            : 'the scheduled date',
          reason,
          sentById: userId,
        });
      } catch (error) {
        console.error('Interview cancellation email could not be sent:', error);
      }
    }

    return updated;
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.interview.delete({
      where: { id },
    });
  }

  // ==================== Feedback Methods ====================

  async submitFeedback(interviewId: string, reviewerId: string, dto: SubmitFeedbackDto) {
    const interview = await this.findOne(interviewId);

    // Verify reviewer exists
    const reviewer = await this.prisma.user.findUnique({
      where: { id: reviewerId },
    });
    if (!reviewer) {
      throw new NotFoundException('Reviewer not found');
    }

    // Upsert feedback
    const feedback = await this.prisma.interviewFeedback.upsert({
      where: {
        interviewId_reviewerId: {
          interviewId,
          reviewerId,
        },
      },
      update: {
        ...dto,
      },
      create: {
        interviewId,
        reviewerId,
        ...dto,
      },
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
    });

    // Automatically mark interview as COMPLETED if it was SCHEDULED or RESCHEDULED
    if (
      interview.status === InterviewStatus.SCHEDULED ||
      interview.status === InterviewStatus.RESCHEDULED ||
      interview.status === InterviewStatus.PENDING_FEEDBACK
    ) {
      await this.prisma.interview.update({
        where: { id: interviewId },
        data: { status: InterviewStatus.COMPLETED },
      });
    }

    // Record activity on the application
    await this.prisma.applicationActivity.create({
      data: {
        applicationId: interview.applicationId,
        type: ActivityType.FEEDBACK_SUBMITTED,
        description: `Feedback submitted by ${reviewer.firstName} ${reviewer.lastName} (${dto.recommendation}, Rating: ${dto.overallRating}/5)`,
        performedById: reviewerId,
        metadata: {
          interviewId,
          recommendation: dto.recommendation,
          overallRating: dto.overallRating,
          round: interview.round,
        },
      },
    });

    return feedback;
  }

  async getFeedback(interviewId: string) {
    await this.findOne(interviewId);

    return this.prisma.interviewFeedback.findMany({
      where: { interviewId },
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
      orderBy: { submittedAt: 'desc' },
    });
  }

  async getFeedbackSummary(interviewId: string) {
    const feedbacks = await this.getFeedback(interviewId);

    if (feedbacks.length === 0) {
      return {
        totalFeedbacks: 0,
        averageRatings: null,
        recommendations: {},
      };
    }

    const total = feedbacks.length;
    const avgTech = feedbacks.reduce((acc, f) => acc + f.technicalRating, 0) / total;
    const avgComm = feedbacks.reduce((acc, f) => acc + f.communicationRating, 0) / total;
    const avgProblem = feedbacks.reduce((acc, f) => acc + f.problemSolvingRating, 0) / total;
    const avgOverall = feedbacks.reduce((acc, f) => acc + f.overallRating, 0) / total;

    const recommendationsCount: Record<string, number> = {};
    for (const f of feedbacks) {
      recommendationsCount[f.recommendation] = (recommendationsCount[f.recommendation] || 0) + 1;
    }

    return {
      totalFeedbacks: total,
      averageRatings: {
        technical: Number(avgTech.toFixed(1)),
        communication: Number(avgComm.toFixed(1)),
        problemSolving: Number(avgProblem.toFixed(1)),
        overall: Number(avgOverall.toFixed(1)),
      },
      recommendations: recommendationsCount,
    };
  }

  // ==================== Reschedule Method ====================

  async reschedule(id: string, dto: RescheduleInterviewDto, userId: string) {
    const interview = await this.findOne(id);

    const scheduledDateObj = new Date(dto.scheduledDate);
    const scheduledTimeObj = dto.scheduledTime ? new Date(dto.scheduledTime) : scheduledDateObj;

    const updated = await this.prisma.interview.update({
      where: { id },
      data: {
        scheduledDate: scheduledDateObj,
        scheduledTime: scheduledTimeObj,
        meetingUrl: dto.meetingUrl !== undefined ? dto.meetingUrl : interview.meetingUrl,
        location: dto.location !== undefined ? dto.location : interview.location,
        status: InterviewStatus.RESCHEDULED,
        notes: dto.reason ? `${interview.notes ? interview.notes + '\n' : ''}[Rescheduled]: ${dto.reason}` : interview.notes,
      },
      include: {
        application: true,
        participants: {
          include: {
            user: true,
          },
        },
      },
    });

    await this.prisma.applicationActivity.create({
      data: {
        applicationId: interview.applicationId,
        type: ActivityType.INTERVIEW_RESCHEDULED,
        description: `Interview for ${interview.round} rescheduled to ${scheduledDateObj.toLocaleDateString()}${
          dto.reason ? ` (${dto.reason})` : ''
        }`,
        performedById: userId,
        metadata: {
          interviewId: id,
          newDate: dto.scheduledDate,
          reason: dto.reason,
        },
      },
    });

    return updated;
  }
}
