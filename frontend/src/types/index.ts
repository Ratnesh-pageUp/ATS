export enum UserRole {
  ADMIN = 'ADMIN',
  RECRUITER = 'RECRUITER',
  INTERVIEWER = 'INTERVIEWER',
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
}

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: UserRole
  status: UserStatus
  phone?: string
  avatar?: string
  createdAt: string
  updatedAt: string
}

export enum ApplicationStatus {
  NEW = 'NEW',
  SCREENING = 'SCREENING',
  SELECTED = 'SELECTED',
  INTERVIEW_SCHEDULED = 'INTERVIEW_SCHEDULED',
  ON_HOLD = 'ON_HOLD',
  REJECTED = 'REJECTED',
  HIRED = 'HIRED',
  WITHDRAWN = 'WITHDRAWN',
}

export interface Application {
  id: string
  referenceNumber: string
  jobPositionId: string
  assignedReviewerId?: string
  candidateName: string
  candidateEmail: string
  candidatePhone: string
  portfolioUrl?: string
  yearsExperience: number
  status: ApplicationStatus
  submittedAt: string
  updatedAt: string
  jobPosition?: JobPosition
  assignedReviewer?: User
  resume?: Resume
}

export enum JobPositionStatus {
  ACTIVE = 'ACTIVE',
  CLOSED = 'CLOSED',
  DRAFT = 'DRAFT',
}

export interface JobPosition {
  id: string
  title: string
  department?: string
  location?: string
  type?: string
  description?: string
  requirements?: string
  status: JobPositionStatus
  isUnlisted?: boolean
  openings: number
  createdAt: string
  updatedAt: string
  _count?: {
    applications: number
  }
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export interface Resume {
  id: string
  applicationId: string
  fileName: string
  originalName: string
  fileSize: number
  mimeType: string
  storageKey: string
  storageUrl?: string
  uploadedAt: string
}

export interface ApplicationNote {
  id: string
  applicationId: string
  authorId: string
  content: string
  createdAt: string
  updatedAt: string
  author: {
    id: string
    firstName: string
    lastName: string
    email: string
  }
}

export interface ApplicationActivity {
  id: string
  applicationId: string
  type: string
  description: string
  metadata?: any
  performedById?: string
  createdAt: string
  performedBy?: {
    id: string
    firstName: string
    lastName: string
  }
}

export interface ApplicationStatusHistory {
  id: string
  applicationId: string
  fromStatus?: ApplicationStatus
  toStatus: ApplicationStatus
  changedById?: string
  reason?: string
  createdAt: string
}

export interface ApplicationDetail extends Application {
  notes?: ApplicationNote[]
  activities?: ApplicationActivity[]
  statusHistory?: ApplicationStatusHistory[]
  interviews?: Interview[]
}

export enum InterviewStatus {
  DRAFT = 'DRAFT',
  SCHEDULED = 'SCHEDULED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  RESCHEDULED = 'RESCHEDULED',
  PENDING_FEEDBACK = 'PENDING_FEEDBACK',
  NO_SHOW = 'NO_SHOW',
}

export enum InterviewMode {
  ONLINE = 'ONLINE',
  OFFLINE = 'OFFLINE',
}

export interface InterviewParticipant {
  id: string
  interviewId: string
  userId: string
  role: string
  user: {
    id: string
    firstName: string
    lastName: string
    email: string
    role?: string
  }
}

export interface Interview {
  id: string
  applicationId: string
  round: string
  scheduledDate?: string
  scheduledTime?: string
  endTime?: string
  mode: InterviewMode
  meetingUrl?: string
  location?: string
  status: InterviewStatus
  notes?: string
  cancellationReason?: string
  createdById: string
  createdAt: string
  updatedAt: string
  application?: {
    id: string
    candidateName: string
    candidateEmail: string
    candidatePhone: string
    status: ApplicationStatus
    referenceNumber: string
    jobPosition?: {
      id: string
      title: string
      department?: string
    }
  }
  participants?: InterviewParticipant[]
  feedbacks?: InterviewFeedback[]
  createdBy?: {
    id: string
    firstName: string
    lastName: string
  }
}

export enum FeedbackRecommendation {
  STRONGLY_RECOMMENDED = 'STRONGLY_RECOMMENDED',
  RECOMMENDED = 'RECOMMENDED',
  HOLD = 'HOLD',
  NOT_RECOMMENDED = 'NOT_RECOMMENDED',
}

export interface InterviewFeedback {
  id: string
  interviewId: string
  reviewerId: string
  technicalRating: number
  communicationRating: number
  problemSolvingRating: number
  overallRating: number
  strengths?: string
  improvements?: string
  generalFeedback?: string
  recommendation: FeedbackRecommendation
  submittedAt: string
  updatedAt: string
  reviewer?: {
    id: string
    firstName: string
    lastName: string
    email: string
    role?: string
  }
}

export interface FeedbackSummary {
  totalFeedbacks: number
  averageRatings: {
    technical: number
    communication: number
    problemSolving: number
    overall: number
  } | null
  recommendations: Record<string, number>
}

export interface AuthResponse {
  user: User
  accessToken: string
  refreshToken: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  email: string
  password: string
  firstName: string
  lastName: string
  phone?: string
  role?: UserRole
}
