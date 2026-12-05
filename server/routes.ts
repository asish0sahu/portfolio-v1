import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import {
  isDatabaseConnected,
  getPortfolioData,
  getProfile,
  getExperiences,
  getProjects,
  getSkills,
  getEducation,
  getInquiries,
  createInquiry,
  clearInquiries,
  deleteInquiryById,
} from './db.ts';

const router = Router();

const VALID_INQUIRY_TYPES = new Set(['hire', 'collab', 'general']);
const VALID_SKILL_CATEGORIES = new Set(['all', 'stack', 'tools', 'fundamentals', 'exploring']);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readStringQuery(val: unknown): string | undefined {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim();
  return trimmed.length > 0 && trimmed.length <= 80 ? trimmed : undefined;
}

router.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    database: isDatabaseConnected() ? 'mongodb' : 'in-memory',
    timestamp: new Date().toISOString(),
  });
});

router.get('/portfolio', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await getPortfolioData();
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get('/profile', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await getProfile();
    res.json(profile);
  } catch (err) {
    next(err);
  }
});

router.get('/experiences', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const skill = readStringQuery(req.query.skill);
    const experiences = await getExperiences(skill);
    res.json(experiences);
  } catch (err) {
    next(err);
  }
});

router.get('/projects', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const skill = readStringQuery(req.query.skill);
    const projects = await getProjects(skill);
    res.json(projects);
  } catch (err) {
    next(err);
  }
});

router.get('/skills', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const categoryRaw = readStringQuery(req.query.category);
    const category = categoryRaw && VALID_SKILL_CATEGORIES.has(categoryRaw) ? categoryRaw : undefined;
    const skills = await getSkills(category);
    res.json(skills);
  } catch (err) {
    next(err);
  }
});

router.get('/education', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const education = await getEducation();
    res.json(education);
  } catch (err) {
    next(err);
  }
});

router.get('/inquiries', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const inquiries = await getInquiries();
    res.json(inquiries);
  } catch (err) {
    next(err);
  }
});

router.post('/inquiries', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      res.status(400).json({ error: 'Invalid request payload' });
      return;
    }

    const senderName = typeof body.senderName === 'string' ? body.senderName.trim() : '';
    const senderEmail = typeof body.senderEmail === 'string' ? body.senderEmail.trim() : '';
    const company = typeof body.company === 'string' ? body.company.trim() : undefined;
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const rawType = typeof body.type === 'string' ? body.type.trim() : 'hire';

    if (!senderName || senderName.length > 100) {
      res.status(400).json({ error: 'Name is required (max 100 characters)' });
      return;
    }
    if (!senderEmail || senderEmail.length > 160 || !EMAIL_REGEX.test(senderEmail)) {
      res.status(400).json({ error: 'Please provide a valid email address' });
      return;
    }
    if (company && company.length > 120) {
      res.status(400).json({ error: 'Company name cannot exceed 120 characters' });
      return;
    }
    if (!message || message.length < 10 || message.length > 2000) {
      res.status(400).json({ error: 'Message must be between 10 and 2000 characters' });
      return;
    }
    if (!VALID_INQUIRY_TYPES.has(rawType)) {
      res.status(400).json({ error: 'Invalid inquiry type' });
      return;
    }

    const created = await createInquiry({
      senderName,
      senderEmail,
      company: company || undefined,
      message,
      type: rawType as 'hire' | 'collab' | 'general',
    });

    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.delete('/inquiries', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    await clearInquiries();
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

router.delete('/inquiries/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!id || id.length > 100) {
      res.status(400).json({ error: 'Invalid inquiry id' });
      return;
    }

    const deleted = await deleteInquiryById(id);
    if (!deleted) {
      res.status(404).json({ error: 'Inquiry not found' });
      return;
    }
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
