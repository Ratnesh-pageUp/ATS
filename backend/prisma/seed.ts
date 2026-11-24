import { PrismaClient, UserRole, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create admin user
  const adminPassword = await bcrypt.hash('Admin@123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@company.com' },
    update: {},
    create: {
      email: 'admin@company.com',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      phone: '+1234567890',
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Create recruiter user
  const recruiterPassword = await bcrypt.hash('Recruiter@123', 12);
  const recruiter = await prisma.user.upsert({
    where: { email: 'recruiter@company.com' },
    update: {},
    create: {
      email: 'recruiter@company.com',
      password: recruiterPassword,
      firstName: 'John',
      lastName: 'Recruiter',
      role: UserRole.RECRUITER,
      status: UserStatus.ACTIVE,
      phone: '+1234567891',
    },
  });
  console.log('✅ Recruiter user created:', recruiter.email);

  // Create interviewer user
  const interviewerPassword = await bcrypt.hash('Interviewer@123', 12);
  const interviewer = await prisma.user.upsert({
    where: { email: 'interviewer@company.com' },
    update: {},
    create: {
      email: 'interviewer@company.com',
      password: interviewerPassword,
      firstName: 'Sarah',
      lastName: 'Interviewer',
      role: UserRole.INTERVIEWER,
      status: UserStatus.ACTIVE,
      phone: '+1234567892',
    },
  });
  console.log('✅ Interviewer user created:', interviewer.email);

  // Create sample job positions
  const jobPositions = [
    {
      title: 'Senior Software Engineer',
      department: 'Engineering',
      location: 'Remote',
      type: 'Full-time',
      description: 'We are looking for a Senior Software Engineer to join our team.',
      requirements: 'Bachelor\'s degree in Computer Science or equivalent. 5+ years of experience.',
      status: 'ACTIVE' as const,
      openings: 2,
    },
    {
      title: 'Frontend Developer',
      department: 'Engineering',
      location: 'New York, NY',
      type: 'Full-time',
      description: 'Join our frontend team to build amazing user experiences.',
      requirements: '3+ years of experience with React and TypeScript.',
      status: 'ACTIVE' as const,
      openings: 1,
    },
    {
      title: 'DevOps Engineer',
      department: 'Infrastructure',
      location: 'San Francisco, CA',
      type: 'Full-time',
      description: 'Help us scale our infrastructure and improve deployment processes.',
      requirements: 'Experience with AWS, Docker, and Kubernetes.',
      status: 'ACTIVE' as const,
      openings: 1,
    },
  ];

  for (const position of jobPositions) {
    const existing = await prisma.jobPosition.findFirst({
      where: { title: position.title },
    });
    const created = existing || await prisma.jobPosition.create({
      data: position,
    });
    console.log('✅ Job position ready:', created.title);
  }

  // Create email templates
  const emailTemplates = [
    {
      name: 'Application Received Confirmation',
      type: 'APPLICATION_RECEIVED' as const,
      subject: 'Application Received - {{jobTitle}} at {{companyName}}',
      body: `Dear {{candidateName}},

Thank you for applying for the {{jobTitle}} position at {{companyName}}.

We have received your application and our team will review it shortly. If your qualifications match our requirements, we will contact you to discuss the next steps.

Best regards,
{{companyName}} Recruitment Team`,
      isActive: true,
      isDefault: true,
    },
    {
      name: 'Interview Invitation',
      type: 'INTERVIEW_INVITATION' as const,
      subject: 'Interview Invitation - {{jobTitle}} at {{companyName}}',
      body: `Dear {{candidateName}},

We are pleased to invite you for an interview for the {{jobTitle}} position.

Interview Details:
- Date: {{interviewDate}}
- Time: {{interviewTime}}
- Mode: {{interviewMode}}
{{#if meetingLink}}- Meeting Link: {{meetingLink}}{{/if}}
{{#if interviewLocation}}- Location: {{interviewLocation}}{{/if}}
- Interviewer: {{interviewerName}}

Please confirm your availability for this interview.

Best regards,
{{companyName}} Recruitment Team`,
      isActive: true,
      isDefault: true,
    },
    {
      name: 'Interview Cancelled',
      type: 'INTERVIEW_CANCELLED' as const,
      subject: 'Interview Cancelled - {{jobTitle}} at {{companyName}}',
      body: `Dear {{candidateName}},

We regret to inform you that your scheduled interview for the {{jobTitle}} position on {{interviewDate}} has been cancelled.

We will contact you shortly to reschedule.

Best regards,
{{companyName}} Recruitment Team`,
      isActive: true,
      isDefault: true,
    },
    {
      name: 'Application Rejected',
      type: 'APPLICATION_REJECTED' as const,
      subject: 'Application Status - {{jobTitle}} at {{companyName}}',
      body: `Dear {{candidateName}},

Thank you for your interest in the {{jobTitle}} position at {{companyName}}.

After careful consideration, we have decided to move forward with other candidates whose qualifications more closely match our current needs.

We appreciate the time you invested in the application process and wish you the best in your job search.

Best regards,
{{companyName}} Recruitment Team`,
      isActive: true,
      isDefault: true,
    },
  ];

  for (const template of emailTemplates) {
    const created = await prisma.emailTemplate.upsert({
      where: { type: template.type },
      update: {},
      create: template,
    });
    console.log('✅ Email template created:', created.name);
  }

  console.log('🎉 Database seeding completed!');
  console.log('\n📝 Test Credentials:');
  console.log('Admin: admin@company.com / Admin@123');
  console.log('Recruiter: recruiter@company.com / Recruiter@123');
  console.log('Interviewer: interviewer@company.com / Interviewer@123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
