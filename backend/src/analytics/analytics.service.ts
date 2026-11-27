import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ApplicationStatus, InterviewStatus } from '@prisma/client';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats(currentUser?: any) {
    if (currentUser?.role === 'INTERVIEWER') {
      const currentUserId = currentUser.id || currentUser.userId || currentUser.sub;

      const [assignedInterviews, completedInterviews, upcomingInterviews, assignedApplications] =
        await Promise.all([
          this.prisma.interview.count({
            where: {
              participants: {
                some: { userId: currentUserId },
              },
            },
          }),
          this.prisma.interview.count({
            where: {
              participants: {
                some: { userId: currentUserId },
              },
              status: InterviewStatus.COMPLETED,
            },
          }),
          this.prisma.interview.count({
            where: {
              participants: {
                some: { userId: currentUserId },
              },
              scheduledDate: {
                gte: new Date(),
                lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
              },
              status: { in: [InterviewStatus.SCHEDULED, InterviewStatus.RESCHEDULED] },
            },
          }),
          this.prisma.application.count({
            where: {
              interviews: {
                some: {
                  participants: {
                    some: { userId: currentUserId },
                  },
                },
              },
            },
          }),
        ]);

      return {
        applications: {
          total: assignedApplications,
          recent: 0,
          byStatus: {},
          hiringRate: '0',
        },
        jobPositions: {
          total: 0,
          active: 0,
        },
        interviews: {
          total: assignedInterviews,
          upcoming: upcomingInterviews,
          completed: completedInterviews,
          byStatus: {},
        },
        timeToHire: null,
      };
    }

    const [
      totalApplications,
      applicationsByStatus,
      totalJobPositions,
      activeJobPositions,
      totalInterviews,
      interviewsByStatus,
      recentApplications,
      upcomingInterviews,
      averageTimeToHire,
    ] = await Promise.all([
      // Total applications
      this.prisma.application.count(),

      // Applications by status
      this.prisma.application.groupBy({
        by: ['status'],
        _count: true,
      }),

      // Total job positions
      this.prisma.jobPosition.count(),

      // Active job positions
      this.prisma.jobPosition.count({
        where: { status: 'ACTIVE' },
      }),

      // Total interviews
      this.prisma.interview.count(),

      // Interviews by status
      this.prisma.interview.groupBy({
        by: ['status'],
        _count: true,
      }),

      // Recent applications (last 7 days)
      this.prisma.application.count({
        where: {
          submittedAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        },
      }),

      // Upcoming interviews (next 7 days)
      this.prisma.interview.count({
        where: {
          scheduledDate: {
            gte: new Date(),
            lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          },
          status: { in: [InterviewStatus.SCHEDULED, InterviewStatus.RESCHEDULED] },
        },
      }),

      // Average time to hire (days between application and selection)
      this.calculateAverageTimeToHire(),
    ]);

    // Calculate hiring rate
    const selectedCount = applicationsByStatus.find(
      (item) => item.status === ApplicationStatus.SELECTED,
    )?._count || 0;

    const hiringRate = totalApplications > 0
      ? ((selectedCount / totalApplications) * 100).toFixed(1)
      : '0';

    return {
      applications: {
        total: totalApplications,
        recent: recentApplications,
        byStatus: applicationsByStatus.reduce((acc, item) => {
          acc[item.status] = item._count;
          return acc;
        }, {} as Record<string, number>),
        hiringRate: `${hiringRate}%`,
      },
      jobPositions: {
        total: totalJobPositions,
        active: activeJobPositions,
      },
      interviews: {
        total: totalInterviews,
        upcoming: upcomingInterviews,
        byStatus: interviewsByStatus.reduce((acc, item) => {
          acc[item.status] = item._count;
          return acc;
        }, {} as Record<string, number>),
      },
      timeToHire: averageTimeToHire,
    };
  }

  private async calculateAverageTimeToHire(): Promise<number | null> {
    const selectedApplications = await this.prisma.application.findMany({
      where: {
        status: ApplicationStatus.SELECTED,
      },
      include: {
        statusHistory: {
          where: {
            toStatus: ApplicationStatus.SELECTED,
          },
          orderBy: {
            createdAt: 'asc',
          },
          take: 1,
        },
      },
    });

    if (selectedApplications.length === 0) {
      return null;
    }

    let totalDays = 0;
    let count = 0;

    for (const app of selectedApplications) {
      if (app.statusHistory.length > 0) {
        const selectedAt = app.statusHistory[0].createdAt;
        const submittedAt = app.submittedAt;
        const days = Math.ceil(
          (selectedAt.getTime() - submittedAt.getTime()) / (1000 * 60 * 60 * 24),
        );
        totalDays += days;
        count++;
      }
    }

    return count > 0 ? Math.round(totalDays / count) : null;
  }

  async getApplicationPipeline() {
    const stages = [
      { status: ApplicationStatus.NEW, label: 'New', order: 1 },
      { status: ApplicationStatus.SCREENING, label: 'Screening', order: 2 },
      { status: ApplicationStatus.INTERVIEW_SCHEDULED, label: 'Interview', order: 3 },
      { status: ApplicationStatus.HIRED, label: 'Hired', order: 4 },
      { status: ApplicationStatus.SELECTED, label: 'Selected', order: 5 },
      { status: ApplicationStatus.ON_HOLD, label: 'On Hold', order: 6 },
      { status: ApplicationStatus.REJECTED, label: 'Rejected', order: 7 },
      { status: ApplicationStatus.WITHDRAWN, label: 'Withdrawn', order: 8 },
    ];

    const counts = await this.prisma.application.groupBy({
      by: ['status'],
      _count: true,
    });

    const countMap = counts.reduce((acc, item) => {
      acc[item.status] = item._count;
      return acc;
    }, {} as Record<string, number>);

    return stages.map((stage) => ({
      ...stage,
      count: countMap[stage.status] || 0,
    }));
  }

  async getTimeToHireTrend(months: number = 6) {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);
    startDate.setDate(1);

    const selectedApplications = await this.prisma.application.findMany({
      where: {
        status: ApplicationStatus.SELECTED,
        submittedAt: {
          gte: startDate,
        },
      },
      include: {
        statusHistory: {
          where: {
            toStatus: ApplicationStatus.SELECTED,
          },
          orderBy: {
            createdAt: 'asc',
          },
          take: 1,
        },
      },
    });

    // Group by month
    const monthlyData: Record<string, { total: number; count: number }> = {};

    for (const app of selectedApplications) {
      if (app.statusHistory.length > 0) {
        const selectedAt = app.statusHistory[0].createdAt;
        const monthKey = `${selectedAt.getFullYear()}-${String(selectedAt.getMonth() + 1).padStart(2, '0')}`;

        const submittedAt = app.submittedAt;
        const days = Math.ceil(
          (selectedAt.getTime() - submittedAt.getTime()) / (1000 * 60 * 60 * 24),
        );

        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = { total: 0, count: 0 };
        }
        monthlyData[monthKey].total += days;
        monthlyData[monthKey].count++;
      }
    }

    return Object.entries(monthlyData)
      .map(([month, data]) => ({
        month,
        avgDays: data.count > 0 ? Math.round(data.total / data.count) : 0,
        hires: data.count,
      }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }

  async getInterviewMetrics(currentUser?: any) {
    if (currentUser?.role === 'INTERVIEWER') {
      const currentUserId = currentUser.id || currentUser.userId || currentUser.sub;
      const [total, completed, avgRating] = await Promise.all([
        this.prisma.interview.count({
          where: {
            participants: {
              some: { userId: currentUserId },
            },
          },
        }),
        this.prisma.interview.count({
          where: {
            participants: {
              some: { userId: currentUserId },
            },
            status: InterviewStatus.COMPLETED,
          },
        }),
        this.prisma.interviewFeedback.aggregate({
          where: {
            reviewerId: currentUserId,
          },
          _avg: {
            overallRating: true,
            technicalRating: true,
            communicationRating: true,
            problemSolvingRating: true,
          },
        }),
      ]);

      return {
        total,
        completed,
        completionRate: total > 0 ? `${((completed / total) * 100).toFixed(1)}%` : '0%',
        averageRatings: {
          overall: avgRating._avg.overallRating?.toFixed(1) || null,
          technical: avgRating._avg.technicalRating?.toFixed(1) || null,
          communication: avgRating._avg.communicationRating?.toFixed(1) || null,
          problemSolving: avgRating._avg.problemSolvingRating?.toFixed(1) || null,
        },
      };
    }

    const [total, completed, avgRating] = await Promise.all([
      // Total interviews
      this.prisma.interview.count(),

      // Completed interviews
      this.prisma.interview.count({
        where: { status: InterviewStatus.COMPLETED },
      }),

      // Average feedback rating
      this.prisma.interviewFeedback.aggregate({
        _avg: {
          overallRating: true,
          technicalRating: true,
          communicationRating: true,
          problemSolvingRating: true,
        },
      }),
    ]);

    return {
      total,
      completed,
      completionRate: total > 0 ? `${((completed / total) * 100).toFixed(1)}%` : '0%',
      averageRatings: {
        overall: avgRating._avg.overallRating?.toFixed(1) || null,
        technical: avgRating._avg.technicalRating?.toFixed(1) || null,
        communication: avgRating._avg.communicationRating?.toFixed(1) || null,
        problemSolving: avgRating._avg.problemSolvingRating?.toFixed(1) || null,
      },
    };
  }

  async getTopJobPositions(limit: number = 5) {
    const positions = await this.prisma.jobPosition.findMany({
      include: {
        _count: {
          select: {
            applications: true,
          },
        },
      },
      orderBy: {
        applications: {
          _count: 'desc',
        },
      },
      take: limit,
    });

    return positions.map((pos) => ({
      id: pos.id,
      title: pos.title,
      department: pos.department,
      applications: pos._count.applications,
      status: pos.status,
    }));
  }

  async getRecentActivity(limit: number = 10, currentUser?: any) {
    const where: any = {};
    if (currentUser?.role === 'INTERVIEWER') {
      const currentUserId = currentUser.id || currentUser.userId || currentUser.sub;
      where.application = {
        interviews: {
          some: {
            participants: {
              some: { userId: currentUserId },
            },
          },
        },
      };
    }

    const activities = await this.prisma.applicationActivity.findMany({
      where,
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        application: {
          select: {
            id: true,
            candidateName: true,
            referenceNumber: true,
            jobPosition: {
              select: {
                title: true,
              },
            },
          },
        },
        performedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return activities.map((activity) => ({
      id: activity.id,
      applicationId: activity.application.id,
      type: activity.type,
      description: activity.description,
      createdAt: activity.createdAt,
      candidate: {
        id: activity.application.id,
        name: activity.application.candidateName,
        referenceNumber: activity.application.referenceNumber,
        jobTitle: activity.application.jobPosition.title,
      },
      performedBy: activity.performedBy
        ? `${activity.performedBy.firstName} ${activity.performedBy.lastName}`
        : null,
    }));
  }
}
