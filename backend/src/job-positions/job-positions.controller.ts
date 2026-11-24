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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JobPositionsService } from './job-positions.service';
import { CreateJobPositionDto, UpdateJobPositionDto, QueryJobPositionsDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { UserRole, JobPositionStatus } from '@prisma/client';

@ApiTags('Job Positions')
@Controller('job-positions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class JobPositionsController {
  constructor(private readonly jobPositionsService: JobPositionsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.RECRUITER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new job position' })
  @ApiResponse({ status: 201, description: 'Job position created successfully' })
  create(@Body() createDto: CreateJobPositionDto) {
    return this.jobPositionsService.create(createDto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.RECRUITER, UserRole.INTERVIEWER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all job positions with filters' })
  @ApiResponse({ status: 200, description: 'Job positions retrieved successfully' })
  findAll(@Query() query: QueryJobPositionsDto) {
    return this.jobPositionsService.findAll(query);
  }

  @Get('active')
  @Public()
  @ApiOperation({ summary: 'Get active job positions (public endpoint)' })
  @ApiResponse({ status: 200, description: 'Active job positions retrieved successfully' })
  findActivePositions() {
    return this.jobPositionsService.findActivePositions();
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER, UserRole.INTERVIEWER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get job position by ID' })
  @ApiResponse({ status: 200, description: 'Job position retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Job position not found' })
  findOne(@Param('id') id: string) {
    return this.jobPositionsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update job position' })
  @ApiResponse({ status: 200, description: 'Job position updated successfully' })
  @ApiResponse({ status: 404, description: 'Job position not found' })
  update(@Param('id') id: string, @Body() updateDto: UpdateJobPositionDto) {
    return this.jobPositionsService.update(id, updateDto);
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN, UserRole.RECRUITER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update job position status' })
  @ApiResponse({ status: 200, description: 'Job position status updated successfully' })
  @ApiResponse({ status: 404, description: 'Job position not found' })
  updateStatus(
    @Param('id') id: string,
    @Body('status') status: JobPositionStatus,
  ) {
    return this.jobPositionsService.updateStatus(id, status);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete job position' })
  @ApiResponse({ status: 200, description: 'Job position deleted successfully' })
  @ApiResponse({ status: 404, description: 'Job position not found' })
  remove(@Param('id') id: string) {
    return this.jobPositionsService.remove(id);
  }
}
