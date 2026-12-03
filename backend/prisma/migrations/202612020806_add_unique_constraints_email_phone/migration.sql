-- Add composite unique constraints to prevent duplicate applications for same job
-- A candidate can apply to multiple different jobs, but not to the same job twice

-- Add composite unique constraint: candidateEmail + jobPositionId
ALTER TABLE applications ADD CONSTRAINT applications_candidate_email_job_position_key UNIQUE ("candidateEmail", "jobPositionId");

-- Add composite unique constraint: candidatePhone + jobPositionId
ALTER TABLE applications ADD CONSTRAINT applications_candidate_phone_job_position_key UNIQUE ("candidatePhone", "jobPositionId");