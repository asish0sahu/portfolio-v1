import mongoose from 'mongoose';
import {
  ProfileModel,
  ExperienceModel,
  ProjectModel,
  SkillModel,
  EducationModel,
  InquiryModel,
} from './models.ts';
import {
  SEED_PERSONAL_INFO,
  SEED_EXPERIENCES,
  SEED_PROJECTS,
  SEED_SKILLS,
  SEED_EDUCATION,
  SEED_INQUIRIES,
} from './seedData.ts';
import type {
  PersonalInfo,
  Experience,
  Project,
  Skill,
  Education,
  Inquiry,
  PortfolioData,
} from '../src/types.ts';

mongoose.set('bufferCommands', false);

let mongoConnected = false;

// In-memory store pre-seeded with exact portfolio data (used when MONGODB_URI is not configured/reachable)
const memoryStore: {
  personalInfo: PersonalInfo;
  experiences: Experience[];
  projects: Project[];
  skills: Skill[];
  education: Education[];
  inquiries: Inquiry[];
} = {
  personalInfo: { ...SEED_PERSONAL_INFO },
  experiences: SEED_EXPERIENCES.map((e) => ({ ...e, details: [...e.details], techStack: [...e.techStack] })),
  projects: SEED_PROJECTS.map((p) => ({ ...p, techStack: [...p.techStack], impact: [...p.impact] })),
  skills: SEED_SKILLS.map((s) => ({ ...s })),
  education: SEED_EDUCATION.map((ed) => ({ ...ed })),
  inquiries: SEED_INQUIRIES.map((inq) => ({ ...inq })),
};

async function seedMongoIfEmpty(): Promise<void> {
  const [profileCount, expCount, projCount, skillCount, eduCount, inqCount] = await Promise.all([
    ProfileModel.countDocuments(),
    ExperienceModel.countDocuments(),
    ProjectModel.countDocuments(),
    SkillModel.countDocuments(),
    EducationModel.countDocuments(),
    InquiryModel.countDocuments(),
  ]);

  if (profileCount === 0) {
    await ProfileModel.create(SEED_PERSONAL_INFO);
  }
  if (expCount === 0) {
    await ExperienceModel.insertMany(
      SEED_EXPERIENCES.map((exp, idx) => ({ ...exp, order: idx }))
    );
  }
  if (projCount === 0) {
    await ProjectModel.insertMany(
      SEED_PROJECTS.map((proj, idx) => ({ ...proj, order: idx }))
    );
  }
  if (skillCount === 0) {
    await SkillModel.insertMany(
      SEED_SKILLS.map((skill, idx) => ({ ...skill, order: idx }))
    );
  }
  if (eduCount === 0) {
    await EducationModel.insertMany(
      SEED_EDUCATION.map((edu, idx) => ({ ...edu, order: idx }))
    );
  }
  if (inqCount === 0) {
    await InquiryModel.insertMany(SEED_INQUIRIES);
  }

  const education = SEED_EDUCATION[0];
  if (education) {
    await EducationModel.updateOne(
      { institution: education.institution },
      { $set: { period: education.period } }
    );
  }

  const addedSkills = SEED_SKILLS.filter((skill) =>
    ['GenAI', 'LLM API Integration', 'RAG'].includes(skill.name)
  );
  await Promise.all(
    addedSkills.map((skill) =>
      SkillModel.updateOne(
        { name: skill.name },
        { $setOnInsert: { ...skill, order: SEED_SKILLS.indexOf(skill) } },
        { upsert: true }
      )
    )
  );
}

export async function connectDatabase(): Promise<boolean> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    console.info('[DB] MONGODB_URI not set — running with seeded in-memory portfolio store.');
    mongoConnected = false;
    return false;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
    });
    mongoConnected = true;
    await seedMongoIfEmpty();
    console.info('[DB] Connected to MongoDB and verified portfolio seed data.');
    return true;
  } catch (err) {
    mongoConnected = false;
    console.warn(
      '[DB] MongoDB unavailable — falling back to seeded in-memory store:',
      err instanceof Error ? err.message : 'Connection failed'
    );
    return false;
  }
}

export function isDatabaseConnected(): boolean {
  return mongoConnected && mongoose.connection.readyState === 1;
}

export async function getProfile(): Promise<PersonalInfo> {
  if (isDatabaseConnected()) {
    const doc = await ProfileModel.findOne()
      .select('-_id -__v')
      .lean<PersonalInfo>();
    if (doc) return doc;
  }
  return memoryStore.personalInfo;
}

export async function getExperiences(skillFilter?: string): Promise<Experience[]> {
  let list: Experience[];
  if (isDatabaseConnected()) {
    list = await ExperienceModel.find()
      .select('-_id -__v -order')
      .sort({ order: 1 })
      .lean<Experience[]>();
  } else {
    list = memoryStore.experiences;
  }

  if (skillFilter) {
    const needle = skillFilter.toLowerCase();
    return list.filter((exp) =>
      exp.techStack.some(
        (tech) => tech.toLowerCase() === needle || needle.includes(tech.toLowerCase())
      )
    );
  }
  return list;
}

export async function getProjects(skillFilter?: string): Promise<Project[]> {
  let list: Project[];
  if (isDatabaseConnected()) {
    list = await ProjectModel.find()
      .select('-_id -__v -order')
      .sort({ order: 1 })
      .lean<Project[]>();
  } else {
    list = memoryStore.projects;
  }

  if (skillFilter) {
    const needle = skillFilter.toLowerCase();
    return list.filter((proj) =>
      proj.techStack.some(
        (tech) => tech.toLowerCase() === needle || needle.includes(tech.toLowerCase())
      )
    );
  }
  return list;
}

export async function getSkills(categoryFilter?: string): Promise<Skill[]> {
  let list: Skill[];
  if (isDatabaseConnected()) {
    list = await SkillModel.find()
      .select('-_id -__v -order')
      .sort({ order: 1 })
      .lean<Skill[]>();
  } else {
    list = memoryStore.skills;
  }

  if (categoryFilter && categoryFilter !== 'all') {
    return list.filter((s) => s.category === categoryFilter);
  }
  return list;
}

export async function getEducation(): Promise<Education[]> {
  if (isDatabaseConnected()) {
    return EducationModel.find()
      .select('-_id -__v -order')
      .sort({ order: 1 })
      .lean<Education[]>();
  }
  return memoryStore.education;
}

export async function getPortfolioData(): Promise<PortfolioData> {
  const [personalInfo, experiences, projects, skills, education] = await Promise.all([
    getProfile(),
    getExperiences(),
    getProjects(),
    getSkills(),
    getEducation(),
  ]);
  return { personalInfo, experiences, projects, skills, education };
}

export async function getInquiries(): Promise<Inquiry[]> {
  if (isDatabaseConnected()) {
    return InquiryModel.find()
      .select('-_id -__v -createdAt')
      .sort({ createdAt: -1 })
      .lean<Inquiry[]>();
  }
  return [...memoryStore.inquiries];
}

export async function createInquiry(input: {
  senderName: string;
  senderEmail: string;
  company?: string;
  message: string;
  type: 'hire' | 'collab' | 'general';
}): Promise<Inquiry> {
  const inquiry: Inquiry = {
    id: `inq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    senderName: input.senderName,
    senderEmail: input.senderEmail,
    ...(input.company ? { company: input.company } : {}),
    message: input.message,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    type: input.type,
  };

  if (isDatabaseConnected()) {
    await InquiryModel.create(inquiry);
  } else {
    memoryStore.inquiries = [inquiry, ...memoryStore.inquiries];
  }

  return inquiry;
}

export async function clearInquiries(): Promise<void> {
  if (isDatabaseConnected()) {
    await InquiryModel.deleteMany({});
  } else {
    memoryStore.inquiries = [];
  }
}

export async function deleteInquiryById(id: string): Promise<boolean> {
  if (isDatabaseConnected()) {
    const result = await InquiryModel.deleteOne({ id });
    return (result.deletedCount ?? 0) > 0;
  }
  const initialLen = memoryStore.inquiries.length;
  memoryStore.inquiries = memoryStore.inquiries.filter((inq) => inq.id !== id);
  return memoryStore.inquiries.length < initialLen;
}
