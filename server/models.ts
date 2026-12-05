import mongoose from 'mongoose';
import type { PersonalInfo, Experience, Project, Skill, Education, Inquiry } from '../src/types.ts';

const ProfileSchema = new mongoose.Schema<PersonalInfo>({
  name: { type: String, required: true },
  title: { type: String, required: true },
  tagline: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  location: { type: String, required: true },
  github: { type: String, required: true },
  linkedin: { type: String, required: true },
  about: { type: String, required: true },
});

interface ExperienceDoc extends Experience {
  order: number;
}

const ExperienceSchema = new mongoose.Schema<ExperienceDoc>({
  id: { type: String, required: true, unique: true },
  role: { type: String, required: true },
  company: { type: String, required: true },
  location: { type: String, required: true },
  period: { type: String, required: true },
  isCurrent: { type: Boolean, default: false },
  projectTitle: { type: String },
  details: { type: [String], default: [] },
  techStack: { type: [String], default: [] },
  order: { type: Number, default: 0 },
});

interface ProjectDoc extends Project {
  order: number;
}

const ProjectSchema = new mongoose.Schema<ProjectDoc>({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  company: { type: String, required: true },
  description: { type: String, required: true },
  fullDescription: { type: String, required: true },
  techStack: { type: [String], default: [] },
  role: { type: String, required: true },
  impact: { type: [String], default: [] },
  github: { type: String },
  demo: { type: String },
  category: { type: String, enum: ['frontend', 'backend', 'fullstack'], required: true },
  order: { type: Number, default: 0 },
});

interface SkillDoc extends Skill {
  order: number;
}

const SkillSchema = new mongoose.Schema<SkillDoc>({
  name: { type: String, required: true, unique: true },
  category: { type: String, enum: ['stack', 'tools', 'fundamentals', 'exploring'], required: true },
  level: { type: Number, required: true, min: 1, max: 5 },
  order: { type: Number, default: 0 },
});

interface EducationDoc extends Education {
  order: number;
}

const EducationSchema = new mongoose.Schema<EducationDoc>({
  degree: { type: String, required: true },
  institution: { type: String, required: true },
  location: { type: String, required: true },
  period: { type: String, required: true },
  grade: { type: String, required: true },
  order: { type: Number, default: 0 },
});

interface InquiryDoc extends Inquiry {
  createdAt?: Date;
}

const InquirySchema = new mongoose.Schema<InquiryDoc>(
  {
    id: { type: String, required: true, unique: true },
    senderName: { type: String, required: true, trim: true, maxlength: 100 },
    senderEmail: { type: String, required: true, trim: true, maxlength: 160 },
    company: { type: String, trim: true, maxlength: 120 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    timestamp: { type: String, required: true },
    type: { type: String, enum: ['hire', 'collab', 'general'], default: 'hire' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const ProfileModel =
  (mongoose.models.Profile as mongoose.Model<PersonalInfo>) ||
  mongoose.model<PersonalInfo>('Profile', ProfileSchema);

export const ExperienceModel =
  (mongoose.models.Experience as mongoose.Model<ExperienceDoc>) ||
  mongoose.model<ExperienceDoc>('Experience', ExperienceSchema);

export const ProjectModel =
  (mongoose.models.Project as mongoose.Model<ProjectDoc>) ||
  mongoose.model<ProjectDoc>('Project', ProjectSchema);

export const SkillModel =
  (mongoose.models.Skill as mongoose.Model<SkillDoc>) ||
  mongoose.model<SkillDoc>('Skill', SkillSchema);

export const EducationModel =
  (mongoose.models.Education as mongoose.Model<EducationDoc>) ||
  mongoose.model<EducationDoc>('Education', EducationSchema);

export const InquiryModel =
  (mongoose.models.Inquiry as mongoose.Model<InquiryDoc>) ||
  mongoose.model<InquiryDoc>('Inquiry', InquirySchema);
