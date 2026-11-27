import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateJobPositionDto, UpdateJobPositionDto, QueryJobPositionsDto } from './dto';
import { JobPositionStatus, Prisma } from '@prisma/client';

@Injectable()
export class JobPositionsService {
  constructor(private prisma: PrismaService) {}

  async create(createDto: CreateJobPositionDto) {
    return this.prisma.jobPosition.create({
      data: createDto,
    });
  }

  async findAll(query: QueryJobPositionsDto) {
    const { page = 1, limit = 10, status, search, department, sortBy = 'createdAt', sortOrder = 'desc' } = query;
    const skip = (page - 1) * limit;

    // Build where clause
    const where: Prisma.JobPositionWhereInput = {};

    if (status) {
      where.status = status;
    }

    if (department) {
      where.department = { contains: department, mode: 'insensitive' };
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { requirements: { contains: search, mode: 'insensitive' } },
        { department: { contains: search, mode: 'insensitive' } },
        { location: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Execute queries
    const [data, total] = await Promise.all([
      this.prisma.jobPosition.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          _count: {
            select: { applications: true },
          },
        },
      }),
      this.prisma.jobPosition.count({ where }),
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
    const jobPosition = await this.prisma.jobPosition.findUnique({
      where: { id },
      include: {
        _count: {
          select: { applications: true },
        },
      },
    });

    if (!jobPosition) {
      throw new NotFoundException(`Job position with ID ${id} not found`);
    }

    return jobPosition;
  }

  async update(id: string, updateDto: UpdateJobPositionDto) {
    await this.findOne(id); // Check existence

    return this.prisma.jobPosition.update({
      where: { id },
      data: updateDto,
    });
  }

  async updateStatus(id: string, status: JobPositionStatus) {
    await this.findOne(id); // Check existence

    return this.prisma.jobPosition.update({
      where: { id },
      data: { status },
    });
  }

  async remove(id: string) {
    await this.findOne(id); // Check existence

    return this.prisma.jobPosition.delete({
      where: { id },
    });
  }

  // Get active job positions for public application form (exclude unlisted)
  async findActivePositions() {
    return this.prisma.jobPosition.findMany({
      where: {
        status: JobPositionStatus.ACTIVE,
        isUnlisted: false,
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        department: true,
        location: true,
        type: true,
        description: true,
        requirements: true,
        openings: true,
        createdAt: true,
      },
    });
  }
}
