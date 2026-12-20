import mongoose, { Schema, models } from 'mongoose';

const CandidateSchema = new Schema(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    mobileNumber: { type: String, required: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

const AdminSchema = new Schema(
  {
    fullName: { type: String, required: true },
    companyName: { type: String, default: '' },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['ADMIN', 'SUPER_ADMIN', 'HR_MANAGER', 'RECRUITER'],
      default: 'ADMIN',
      required: true,
    },
    mfaEnabled: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const JobSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    companyName: { type: String, default: 'TalentBridge Partner' },
    department: { type: String, required: true },
    location: { type: String, required: true },
    experienceRange: { type: String, required: true },
    salaryRange: { type: String, default: '₹6 - 12 LPA' },
    description: { type: String, required: true },
    status: { type: String, enum: ['Draft', 'Published', 'Closed'], default: 'Draft' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true }
);

const ApplicationSchema = new Schema(
  {
    referenceId: { type: String, required: true, unique: true },
    candidateId: { type: Schema.Types.ObjectId, ref: 'Candidate', required: true },
    jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true },
    positionApplied: { type: String, required: true },
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    mobileNumber: { type: String, required: true },
    currentLocation: { type: String, required: true },
    educationalQualifications: { type: String, required: true },
    totalExperience: { type: Number, required: true, min: 0 },
    relevantExperience: { type: Number, required: true, min: 0 },
    currentPreviousEmployer: String,
    currentSalary: String,
    expectedSalary: String,
    noticePeriod: { type: String, required: true },
    additionalComments: String,
    resumeUrl: { type: String, required: true },
    status: {
      type: String,
      enum: ['New', 'Under Review', 'Shortlisted', 'Selected', 'Rejected'],
      default: 'New',
    },
    internalRemarks: String,
    customAnswers: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

ApplicationSchema.index({ candidateId: 1, jobId: 1 }, { unique: true });

const AuditLogSchema = new Schema(
  {
    actorId: { type: Schema.Types.ObjectId, required: true },
    actorRole: {
      type: String,
      enum: ['CANDIDATE', 'ADMIN', 'SUPER_ADMIN', 'HR_MANAGER', 'RECRUITER'],
      required: true,
    },
    actionType: { type: String, required: true },
    targetCollection: { type: String, required: true },
    targetId: Schema.Types.ObjectId,
    fieldChanged: String,
    oldValue: String,
    newValue: String,
    ipAddress: String,
  },
  { timestamps: true }
);

export const Candidate = models.Candidate || mongoose.model('Candidate', CandidateSchema);
export const Admin = models.Admin || mongoose.model('Admin', AdminSchema);
export const Job = models.Job || mongoose.model('Job', JobSchema);
export const Application = models.Application || mongoose.model('Application', ApplicationSchema);
export const AuditLog = models.AuditLog || mongoose.model('AuditLog', AuditLogSchema);