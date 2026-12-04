import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import type {
  BookmarkRecord,
  ChatMessageRecord,
  CourseRecord,
  DiscoveryAnswers,
  EducationLevel,
  LearningStyle,
  MilestoneRecord,
  MilestoneStatus,
  ProjectRecord,
  ProjectStatus,
  PublicUser,
  SkillRecord,
  SkillStatus,
  StudentProfile,
  WorkspacePayload,
} from './shared/types.js';
import {
  clearSessionCookie,
  createSessionToken,
  extractSessionToken,
  hashPassword,
  requireAuth,
  requireCsrfProtection,
  setSessionCookie,
  verifyPassword,
  verifySessionToken,
  type AuthenticatedRequest,
} from './server/auth.js';
import {
  analyzeCareerDiscoveryWithAI,
  chatWithCareerAgent,
  generateProjectsWithAI,
  generateRoadmapWithAI,
  generateWeeklyActionPlanWithAI,
  isGeminiConfigured,
} from './server/gemini.js';
import {
  createNewId,
  DEMO_USER_EMAIL,
  DEMO_USER_ID,
  getDb,
  resetDemoUserData,
  saveDb,
  type StoredUser,
} from './server/store.js';

const PORT = Number(process.env.PORT) || 3000;

function toPublicUser(u: StoredUser): PublicUser {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    isDemo: u.isDemo,
    createdAt: u.createdAt,
  };
}

function getWorkspaceForUser(userId: string): WorkspacePayload | null {
  const db = getDb();
  const user = db.users.find((u) => u.id === userId);
  if (!user) return null;

  let profile = db.studentProfiles.find((p) => p.userId === userId);
  if (!profile) {
    profile = {
      userId,
      fullName: user.name,
      educationLevel: 'Class 10',
      stream: '',
      interests: [],
      favoriteSubjects: [],
      currentSkills: [],
      careerGoals: '',
      preferredLearningStyle: 'Hands-on Projects',
      selectedCareerTitle: '',
      targetTimeline: '',
      bio: '',
      avatarUrl: '',
      onboardingCompleted: false,
      updatedAt: new Date().toISOString(),
    };
    db.studentProfiles.push(profile);
    saveDb();
  }

  const userAssessments = db.assessments.filter((a) => a.userId === userId);
  const latestAssessment = userAssessments.length > 0 ? userAssessments[userAssessments.length - 1] : null;

  const userRecs = db.careerRecommendations.filter((r) => r.userId === userId);
  const recommendations = userRecs.length > 0 ? userRecs[userRecs.length - 1] : null;

  const userRoadmaps = db.roadmaps.filter((r) => r.userId === userId);
  const roadmap = userRoadmaps.length > 0 ? userRoadmaps[userRoadmaps.length - 1] : null;

  const milestones = roadmap
    ? db.milestones.filter((m) => m.userId === userId && m.roadmapId === roadmap.id).sort((a, b) => a.order - b.order)
    : [];

  const skills = db.skills.filter((s) => s.userId === userId);
  const courses = db.courses.filter((c) => c.userId === userId);
  const projects = db.projects.filter((p) => p.userId === userId);
  const bookmarks = db.bookmarks.filter((b) => b.userId === userId);

  const userPlans = db.weeklyPlans.filter((w) => w.userId === userId);
  const weeklyPlan = userPlans.length > 0 ? userPlans[userPlans.length - 1] : null;

  const chatHistory = db.chatHistory.filter((c) => c.userId === userId);

  return {
    user: toPublicUser(user),
    profile,
    latestAssessment,
    recommendations,
    roadmap,
    milestones,
    skills,
    courses,
    projects,
    opportunities: db.opportunities,
    bookmarks,
    weeklyPlan,
    chatHistory,
    aiConfigured: isGeminiConfigured(),
  };
}

function cleanStringArray(val: unknown, maxItems = 15, maxLen = 80): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item): item is string => typeof item === 'string')
    .map((s) => s.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function isValidHttpUrl(urlStr: string): boolean {
  if (!urlStr) return true;
  try {
    const parsed = new URL(urlStr);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '1mb' }));

  // Initialize DB on boot
  getDb();

  // CSRF check for all /api mutations
  app.use('/api', requireCsrfProtection);

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, aiConfigured: isGeminiConfigured() });
  });

  // Auth routes
  app.post('/api/auth/signup', (req, res) => {
    const { name, email, password } = req.body ?? {};
    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
      res.status(400).json({ error: 'Please enter your full name (2-80 characters).' });
      return;
    }
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (typeof password !== 'string' || password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }

    const db = getDb();
    const normalizedEmail = email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    const now = new Date().toISOString();
    const newUser: StoredUser = {
      id: createNewId('usr'),
      email: normalizedEmail,
      name: name.trim(),
      passwordHash: hash,
      salt,
      createdAt: now,
    };
    db.users.push(newUser);

    const newProfile: StudentProfile = {
      userId: newUser.id,
      fullName: newUser.name,
      educationLevel: 'Class 10',
      stream: '',
      interests: [],
      favoriteSubjects: [],
      currentSkills: [],
      careerGoals: '',
      preferredLearningStyle: 'Hands-on Projects',
      selectedCareerTitle: '',
      targetTimeline: '',
      bio: '',
      avatarUrl: '',
      onboardingCompleted: false,
      updatedAt: now,
    };
    db.studentProfiles.push(newProfile);
    saveDb();

    const token = createSessionToken(newUser.id, newUser.email);
    setSessionCookie(req, res, token);
    res.status(201).json({ token, workspace: getWorkspaceForUser(newUser.id) });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body ?? {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const db = getDb();
    const normalizedEmail = email.trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!user || !verifyPassword(password, user.salt, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = createSessionToken(user.id, user.email);
    setSessionCookie(req, res, token);
    res.json({ token, workspace: getWorkspaceForUser(user.id) });
  });

  app.post('/api/auth/demo', (req, res) => {
    const db = getDb();
    let demoUser = db.users.find((u) => u.id === DEMO_USER_ID);
    if (!demoUser) {
      const { salt, hash } = hashPassword('DemoPass123!');
      demoUser = {
        id: DEMO_USER_ID,
        email: DEMO_USER_EMAIL,
        name: 'Arjun Sharma',
        isDemo: true,
        passwordHash: hash,
        salt,
        createdAt: new Date().toISOString(),
      };
      db.users.push(demoUser);
      resetDemoUserData(DEMO_USER_ID);
    }

    const token = createSessionToken(demoUser.id, demoUser.email);
    setSessionCookie(req, res, token);
    res.json({ token, workspace: getWorkspaceForUser(demoUser.id) });
  });

  app.post('/api/auth/logout', (req, res) => {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  app.get('/api/auth/me', (req, res) => {
    const token = extractSessionToken(req);
    const payload = token ? verifySessionToken(token) : null;
    if (!payload) {
      res.status(401).json({ error: 'Not signed in.' });
      return;
    }
    const workspace = getWorkspaceForUser(payload.uid);
    if (!workspace) {
      res.status(401).json({ error: 'Session account no longer exists.' });
      return;
    }
    res.json({ token, workspace });
  });

  // Workspace snapshot
  app.get('/api/workspace', requireAuth, (req: AuthenticatedRequest, res) => {
    const workspace = getWorkspaceForUser(req.userId!);
    if (!workspace) {
      res.status(404).json({ error: 'Workspace not found.' });
      return;
    }
    res.json({ workspace });
  });

  // Demo reset
  app.post('/api/demo/reset', requireAuth, (req: AuthenticatedRequest, res) => {
    const userId = req.userId!;
    const db = getDb();
    const user = db.users.find((u) => u.id === userId);
    if (!user?.isDemo) {
      res.status(403).json({ error: 'Demo reset is only available on the demo account.' });
      return;
    }
    resetDemoUserData(userId);
    res.json({ workspace: getWorkspaceForUser(userId) });
  });

  // Profile & Onboarding update
  app.put('/api/profile', requireAuth, (req: AuthenticatedRequest, res) => {
    const userId = req.userId!;
    const db = getDb();
    const profile = db.studentProfiles.find((p) => p.userId === userId);
    const user = db.users.find((u) => u.id === userId);
    if (!profile || !user) {
      res.status(404).json({ error: 'Student profile not found.' });
      return;
    }

    const body = req.body ?? {};
    const validEdu: EducationLevel[] = [
      'Class 10',
      'Class 11-12 / Intermediate',
      'Undergraduate / College',
      'Graduate / Early Career',
    ];
    const validStyles: LearningStyle[] = [
      'Hands-on Projects',
      'Visual & Video Courses',
      'Structured Reading & Docs',
      'Interactive Challenges',
    ];

    if (typeof body.fullName === 'string' && body.fullName.trim().length >= 2) {
      profile.fullName = body.fullName.trim().slice(0, 80);
      user.name = profile.fullName;
    }
    if (validEdu.includes(body.educationLevel)) {
      profile.educationLevel = body.educationLevel;
    }
    if (typeof body.stream === 'string') {
      profile.stream = body.stream.trim().slice(0, 120);
    }
    if (Array.isArray(body.interests)) {
      profile.interests = cleanStringArray(body.interests, 15, 60);
    }
    if (Array.isArray(body.favoriteSubjects)) {
      profile.favoriteSubjects = cleanStringArray(body.favoriteSubjects, 15, 60);
    }
    if (Array.isArray(body.currentSkills)) {
      profile.currentSkills = cleanStringArray(body.currentSkills, 20, 60);
    }
    if (typeof body.careerGoals === 'string') {
      profile.careerGoals = body.careerGoals.trim().slice(0, 500);
    }
    if (validStyles.includes(body.preferredLearningStyle)) {
      profile.preferredLearningStyle = body.preferredLearningStyle;
    }
    if (typeof body.targetTimeline === 'string') {
      profile.targetTimeline = body.targetTimeline.trim().slice(0, 140);
    }
    if (typeof body.bio === 'string') {
      profile.bio = body.bio.trim().slice(0, 400);
    }
    if (typeof body.onboardingCompleted === 'boolean') {
      profile.onboardingCompleted = body.onboardingCompleted;
    }

    // Sync any newly added skills into skills tracker if empty
    if (db.skills.filter((s) => s.userId === userId).length === 0 && profile.currentSkills.length > 0) {
      const now = new Date().toISOString();
      profile.currentSkills.slice(0, 6).forEach((sk) => {
        db.skills.push({
          id: createNewId('sk'),
          userId,
          name: sk,
          category: 'Foundation',
          targetLevel: 'Proficient',
          currentLevel: 'Learning',
          progressPct: 30,
          status: 'learning',
          updatedAt: now,
        });
      });
    }

    profile.updatedAt = new Date().toISOString();
    saveDb();
    res.json({ workspace: getWorkspaceForUser(userId) });
  });

  // AI Career Discovery
  app.post('/api/ai/discover', requireAuth, async (req: AuthenticatedRequest, res) => {
    const userId = req.userId!;
    const db = getDb();
    const profile = db.studentProfiles.find((p) => p.userId === userId);
    if (!profile) {
      res.status(404).json({ error: 'Student profile not found.' });
      return;
    }

    const body = req.body as Partial<DiscoveryAnswers>;
    const answers: DiscoveryAnswers = {
      enjoyedActivities: cleanStringArray(body.enjoyedActivities, 10, 120),
      favoriteSubjects: cleanStringArray(body.favoriteSubjects, 10, 80),
      workStyle: typeof body.workStyle === 'string' ? body.workStyle.trim().slice(0, 160) : '',
      problemPreference:
        typeof body.problemPreference === 'string' ? body.problemPreference.trim().slice(0, 160) : '',
      impactGoal: typeof body.impactGoal === 'string' ? body.impactGoal.trim().slice(0, 160) : '',
      weeklyHours: typeof body.weeklyHours === 'string' ? body.weeklyHours.trim().slice(0, 80) : '5-8 hours',
      additionalNotes:
        typeof body.additionalNotes === 'string' ? body.additionalNotes.trim().slice(0, 400) : '',
    };

    if (answers.enjoyedActivities.length === 0 || !answers.workStyle || !answers.problemPreference) {
      res.status(400).json({ error: 'Please complete the assessment questions before analyzing.' });
      return;
    }

    try {
      const aiResult = await analyzeCareerDiscoveryWithAI(profile, answers);
      const now = new Date().toISOString();
      const assessmentId = createNewId('assess');

      db.assessments.push({
        id: assessmentId,
        userId,
        answers,
        createdAt: now,
      });

      db.careerRecommendations.push({
        id: createNewId('rec'),
        userId,
        assessmentId,
        summary: aiResult.summary,
        disclaimer: aiResult.disclaimer,
        careers: aiResult.careers.slice(0, 5).map((c, idx) => ({
          ...c,
          id: createNewId(`car${idx}`),
        })),
        alternatives: aiResult.alternatives.slice(0, 4),
        createdAt: now,
      });

      saveDb();
      res.json({ workspace: getWorkspaceForUser(userId) });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Career discovery failed.';
      const status = msg.includes('GEMINI_API_KEY') ? 503 : 500;
      res.status(status).json({ error: msg });
    }
  });

  // Select career goal & generate roadmap + skills + courses
  app.post('/api/ai/select-career', requireAuth, async (req: AuthenticatedRequest, res) => {
    const userId = req.userId!;
    const db = getDb();
    const profile = db.studentProfiles.find((p) => p.userId === userId);
    if (!profile) {
      res.status(404).json({ error: 'Profile not found.' });
      return;
    }

    const { careerTitle } = req.body ?? {};
    if (typeof careerTitle !== 'string' || careerTitle.trim().length < 2) {
      res.status(400).json({ error: 'Valid careerTitle is required.' });
      return;
    }

    const cleanTitle = careerTitle.trim().slice(0, 100);
    try {
      const generated = await generateRoadmapWithAI(profile, cleanTitle, []);
      const now = new Date().toISOString();
      const roadmapId = createNewId('rm');

      profile.selectedCareerTitle = cleanTitle;
      profile.updatedAt = now;

      db.roadmaps.push({
        id: roadmapId,
        userId,
        careerTitle: cleanTitle,
        educationLevel: profile.educationLevel,
        summary: generated.summary,
        generatedAt: now,
        updatedAt: now,
      });

      // Replace old roadmap milestones for active view
      db.milestones = db.milestones.filter((m) => m.userId !== userId);
      const newMilestones: MilestoneRecord[] = generated.milestones.map((m, idx) => ({
        id: createNewId('ms'),
        userId,
        roadmapId,
        stage: m.stage,
        category: m.category,
        title: m.title,
        description: m.description,
        estimatedDuration: m.estimatedDuration,
        status: 'pending',
        order: idx + 1,
        completedAt: null,
      }));
      db.milestones.push(...newMilestones);

      // Update skills cleanly
      db.skills = db.skills.filter((s) => s.userId !== userId);
      const newSkills: SkillRecord[] = generated.skills.slice(0, 8).map((s) => ({
        id: createNewId('sk'),
        userId,
        name: s.name,
        category: s.category,
        targetLevel: s.targetLevel,
        currentLevel: profile.currentSkills.some((cs) => cs.toLowerCase().includes(s.name.toLowerCase()))
          ? 'Learning'
          : 'Not Started',
        progressPct: profile.currentSkills.some((cs) => cs.toLowerCase().includes(s.name.toLowerCase())) ? 35 : 10,
        status: profile.currentSkills.some((cs) => cs.toLowerCase().includes(s.name.toLowerCase()))
          ? 'learning'
          : 'not_started',
        updatedAt: now,
      }));
      db.skills.push(...newSkills);

      // Update courses with URL validation
      db.courses = db.courses.filter((c) => c.userId !== userId);
      const newCourses: CourseRecord[] = generated.courses.slice(0, 6).map((c) => ({
        id: createNewId('crs'),
        userId,
        title: c.title,
        provider: c.provider,
        url: isValidHttpUrl(c.url) ? c.url : 'https://www.freecodecamp.org/learn',
        difficulty: c.difficulty,
        duration: c.duration,
        description: c.description,
        skillTag: c.skillTag,
        isVerifiedSource: true,
        completed: false,
        createdAt: now,
      }));
      db.courses.push(...newCourses);

      saveDb();
      res.json({ workspace: getWorkspaceForUser(userId) });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Roadmap generation failed.';
      const status = msg.includes('GEMINI_API_KEY') ? 503 : 500;
      res.status(status).json({ error: msg });
    }
  });

  // Dynamically regenerate/adapt roadmap keeping completed milestones
  app.post('/api/ai/roadmap/regenerate', requireAuth, async (req: AuthenticatedRequest, res) => {
    const userId = req.userId!;
    const db = getDb();
    const profile = db.studentProfiles.find((p) => p.userId === userId);
    if (!profile) {
      res.status(404).json({ error: 'Profile not found.' });
      return;
    }

    const careerTitle = profile.selectedCareerTitle || profile.careerGoals || 'Software Engineer';
    const existingRoadmaps = db.roadmaps.filter((r) => r.userId === userId);
    const activeRoadmap = existingRoadmaps[existingRoadmaps.length - 1];
    const completed = activeRoadmap
      ? db.milestones.filter((m) => m.userId === userId && m.roadmapId === activeRoadmap.id && m.status === 'completed')
      : [];

    try {
      const generated = await generateRoadmapWithAI(profile, careerTitle, completed);
      const now = new Date().toISOString();
      const roadmapId = createNewId('rm');

      db.roadmaps.push({
        id: roadmapId,
        userId,
        careerTitle,
        educationLevel: profile.educationLevel,
        summary: generated.summary,
        generatedAt: now,
        updatedAt: now,
      });

      const preservedCompleted = completed.map((m, idx) => ({
        ...m,
        roadmapId,
        order: idx + 1,
      }));
      const freshPending: MilestoneRecord[] = generated.milestones
        .slice(0, Math.max(6, 12 - preservedCompleted.length))
        .map((m, idx) => ({
          id: createNewId('ms'),
          userId,
          roadmapId,
          stage: m.stage,
          category: m.category,
          title: m.title,
          description: m.description,
          estimatedDuration: m.estimatedDuration,
          status: 'pending',
          order: preservedCompleted.length + idx + 1,
          completedAt: null,
        }));

      db.milestones = db.milestones.filter((m) => m.userId !== userId);
      db.milestones.push(...preservedCompleted, ...freshPending);
      saveDb();

      res.json({ workspace: getWorkspaceForUser(userId) });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Roadmap adaptation failed.';
      const status = msg.includes('GEMINI_API_KEY') ? 503 : 500;
      res.status(status).json({ error: msg });
    }
  });

  // Update milestone status
  app.patch('/api/milestones/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const userId = req.userId!;
    const db = getDb();
    const milestone = db.milestones.find((m) => m.id === req.params.id && m.userId === userId);
    if (!milestone) {
      res.status(404).json({ error: 'Milestone not found.' });
      return;
    }
    const { status } = req.body ?? {};
    const valid: MilestoneStatus[] = ['pending', 'in_progress', 'completed'];
    if (!valid.includes(status)) {
      res.status(400).json({ error: 'Invalid milestone status.' });
      return;
    }
    milestone.status = status;
    milestone.completedAt = status === 'completed' ? new Date().toISOString() : null;
    saveDb();
    res.json({ workspace: getWorkspaceForUser(userId) });
  });

  // Skills endpoints
  app.post('/api/skills', requireAuth, (req: AuthenticatedRequest, res) => {
    const userId = req.userId!;
    const { name, category } = req.body ?? {};
    if (typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ error: 'Skill name is required.' });
      return;
    }
    const db = getDb();
    const newSkill: SkillRecord = {
      id: createNewId('sk'),
      userId,
      name: name.trim().slice(0, 60),
      category: typeof category === 'string' && category.trim() ? category.trim().slice(0, 40) : 'Custom Skill',
      targetLevel: 'Proficient',
      currentLevel: 'Learning',
      progressPct: 20,
      status: 'learning',
      updatedAt: new Date().toISOString(),
    };
    db.skills.push(newSkill);
    saveDb();
    res.status(201).json({ workspace: getWorkspaceForUser(userId) });
  });

  app.patch('/api/skills/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const userId = req.userId!;
    const db = getDb();
    const skill = db.skills.find((s) => s.id === req.params.id && s.userId === userId);
    if (!skill) {
      res.status(404).json({ error: 'Skill not found.' });
      return;
    }
    const { progressPct, status } = req.body ?? {};
    if (typeof progressPct === 'number' && progressPct >= 0 && progressPct <= 100) {
      skill.progressPct = Math.round(progressPct);
      if (skill.progressPct === 0) skill.status = 'not_started';
      else if (skill.progressPct < 45) skill.status = 'learning';
      else if (skill.progressPct < 85) skill.status = 'practicing';
      else skill.status = 'proficient';
    }
    const validStatuses: SkillStatus[] = ['not_started', 'learning', 'practicing', 'proficient'];
    if (validStatuses.includes(status)) {
      skill.status = status;
    }
    skill.currentLevel =
      skill.status === 'proficient'
        ? 'Proficient'
        : skill.status === 'practicing'
          ? 'Practicing'
          : skill.status === 'learning'
            ? 'Learning'
            : 'Not Started';
    skill.updatedAt = new Date().toISOString();
    saveDb();
    res.json({ workspace: getWorkspaceForUser(userId) });
  });

  // Course completion toggle
  app.patch('/api/courses/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const userId = req.userId!;
    const db = getDb();
    const course = db.courses.find((c) => c.id === req.params.id && c.userId === userId);
    if (!course) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }
    if (typeof req.body?.completed === 'boolean') {
      course.completed = req.body.completed;
    }
    saveDb();
    res.json({ workspace: getWorkspaceForUser(userId) });
  });

  // Generate AI Projects
  app.post('/api/ai/projects/generate', requireAuth, async (req: AuthenticatedRequest, res) => {
    const userId = req.userId!;
    const db = getDb();
    const profile = db.studentProfiles.find((p) => p.userId === userId);
    if (!profile) {
      res.status(404).json({ error: 'Profile not found.' });
      return;
    }

    const skills = db.skills.filter((s) => s.userId === userId);
    const careerTitle = profile.selectedCareerTitle || profile.careerGoals || 'Software Engineer';

    try {
      const result = await generateProjectsWithAI(profile, skills, careerTitle);
      const now = new Date().toISOString();

      // Preserve user's saved/in_progress/completed projects, refresh recommended ones
      db.projects = db.projects.filter((p) => !(p.userId === userId && p.status === 'recommended'));
      const added: ProjectRecord[] = result.projects.map((p) => ({
        id: createNewId('prj'),
        userId,
        title: p.title,
        difficulty: p.difficulty,
        technologies: p.technologies,
        expectedOutcome: p.expectedOutcome,
        estimatedDuration: p.estimatedDuration,
        description: p.description,
        implementationPlan: p.implementationPlan,
        githubChecklist: p.githubChecklist,
        status: 'recommended',
        repoUrl: '',
        createdAt: now,
        updatedAt: now,
      }));
      db.projects.push(...added);
      saveDb();
      res.json({ workspace: getWorkspaceForUser(userId) });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Project generation failed.';
      const status = msg.includes('GEMINI_API_KEY') ? 503 : 500;
      res.status(status).json({ error: msg });
    }
  });

  // Update project status or repoUrl
  app.patch('/api/projects/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const userId = req.userId!;
    const db = getDb();
    const project = db.projects.find((p) => p.id === req.params.id && p.userId === userId);
    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    const { status, repoUrl } = req.body ?? {};
    const validStatuses: ProjectStatus[] = ['recommended', 'saved', 'in_progress', 'completed'];
    if (validStatuses.includes(status)) {
      project.status = status;
    }
    if (typeof repoUrl === 'string') {
      const trimmed = repoUrl.trim().slice(0, 200);
      if (trimmed && !isValidHttpUrl(trimmed)) {
        res.status(400).json({ error: 'Repository URL must start with https:// or http://' });
        return;
      }
      project.repoUrl = trimmed;
    }
    project.updatedAt = new Date().toISOString();
    saveDb();
    res.json({ workspace: getWorkspaceForUser(userId) });
  });

  // Bookmarks
  app.post('/api/bookmarks', requireAuth, (req: AuthenticatedRequest, res) => {
    const userId = req.userId!;
    const { opportunityId, status, notes } = req.body ?? {};
    const db = getDb();
    if (!db.opportunities.some((o) => o.id === opportunityId)) {
      res.status(404).json({ error: 'Opportunity not found.' });
      return;
    }
    const existing = db.bookmarks.find((b) => b.userId === userId && b.opportunityId === opportunityId);
    if (existing) {
      if (status === 'saved' || status === 'applied') existing.status = status;
      if (typeof notes === 'string') existing.notes = notes.trim().slice(0, 300);
    } else {
      const bm: BookmarkRecord = {
        id: createNewId('bm'),
        userId,
        opportunityId,
        status: status === 'applied' ? 'applied' : 'saved',
        notes: typeof notes === 'string' ? notes.trim().slice(0, 300) : '',
        createdAt: new Date().toISOString(),
      };
      db.bookmarks.push(bm);
    }
    saveDb();
    res.json({ workspace: getWorkspaceForUser(userId) });
  });

  app.delete('/api/bookmarks/:opportunityId', requireAuth, (req: AuthenticatedRequest, res) => {
    const userId = req.userId!;
    const db = getDb();
    db.bookmarks = db.bookmarks.filter(
      (b) => !(b.userId === userId && b.opportunityId === req.params.opportunityId)
    );
    saveDb();
    res.json({ workspace: getWorkspaceForUser(userId) });
  });

  // Generate AI Weekly Action Plan
  app.post('/api/ai/weekly-plan', requireAuth, async (req: AuthenticatedRequest, res) => {
    const userId = req.userId!;
    const workspace = getWorkspaceForUser(userId);
    if (!workspace) {
      res.status(404).json({ error: 'Workspace not found.' });
      return;
    }

    try {
      const generated = await generateWeeklyActionPlanWithAI({
        profile: workspace.profile,
        milestones: workspace.milestones,
        skills: workspace.skills,
        courses: workspace.courses,
        projects: workspace.projects,
        bookmarks: workspace.bookmarks,
        opportunities: workspace.opportunities,
        weeklyPlan: workspace.weeklyPlan,
      });

      const db = getDb();
      db.weeklyPlans.push({
        id: createNewId('wp'),
        userId,
        weekLabel: generated.weekLabel,
        focusTheme: generated.focusTheme,
        nextBestAction: generated.nextBestAction,
        skillGaps: generated.skillGaps,
        codingChallenge: generated.codingChallenge,
        tasks: generated.tasks.map((t, idx) => ({
          id: createNewId(`wt${idx}`),
          day: t.day,
          title: t.title,
          category: t.category,
          durationMinutes: t.durationMinutes,
          completed: false,
        })),
        createdAt: new Date().toISOString(),
      });
      saveDb();
      res.json({ workspace: getWorkspaceForUser(userId) });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Weekly plan generation failed.';
      const status = msg.includes('GEMINI_API_KEY') ? 503 : 500;
      res.status(status).json({ error: msg });
    }
  });

  // Toggle weekly task completion
  app.patch('/api/weekly-plans/:planId/tasks/:taskId', requireAuth, (req: AuthenticatedRequest, res) => {
    const userId = req.userId!;
    const db = getDb();
    const plan = db.weeklyPlans.find((p) => p.id === req.params.planId && p.userId === userId);
    if (!plan) {
      res.status(404).json({ error: 'Weekly plan not found.' });
      return;
    }
    const task = plan.tasks.find((t) => t.id === req.params.taskId);
    if (!task) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }
    if (typeof req.body?.completed === 'boolean') {
      task.completed = req.body.completed;
    }
    saveDb();
    res.json({ workspace: getWorkspaceForUser(userId) });
  });

  // Personal AI Career Agent Chat
  app.post('/api/ai/agent/chat', requireAuth, async (req: AuthenticatedRequest, res) => {
    const userId = req.userId!;
    const { message } = req.body ?? {};
    if (typeof message !== 'string' || message.trim().length === 0 || message.trim().length > 1500) {
      res.status(400).json({ error: 'Please enter a message (up to 1500 characters).' });
      return;
    }

    const workspace = getWorkspaceForUser(userId);
    if (!workspace) {
      res.status(404).json({ error: 'Workspace not found.' });
      return;
    }

    const cleanMessage = message.trim();
    try {
      const aiReply = await chatWithCareerAgent(
        {
          profile: workspace.profile,
          milestones: workspace.milestones,
          skills: workspace.skills,
          courses: workspace.courses,
          projects: workspace.projects,
          bookmarks: workspace.bookmarks,
          opportunities: workspace.opportunities,
          weeklyPlan: workspace.weeklyPlan,
        },
        workspace.chatHistory,
        cleanMessage
      );

      const db = getDb();
      const now = new Date().toISOString();
      const userMsg: ChatMessageRecord = {
        id: createNewId('msg'),
        userId,
        role: 'user',
        content: cleanMessage,
        suggestedActions: [],
        createdAt: now,
      };
      const assistantMsg: ChatMessageRecord = {
        id: createNewId('msg'),
        userId,
        role: 'assistant',
        content: aiReply.reply,
        suggestedActions: aiReply.suggestedActions.slice(0, 3),
        createdAt: new Date(Date.now() + 1).toISOString(),
      };
      db.chatHistory.push(userMsg, assistantMsg);
      saveDb();

      res.json({ workspace: getWorkspaceForUser(userId) });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Career agent error.';
      const status = msg.includes('GEMINI_API_KEY') ? 503 : 500;
      res.status(status).json({ error: msg });
    }
  });

  app.delete('/api/ai/agent/history', requireAuth, (req: AuthenticatedRequest, res) => {
    const userId = req.userId!;
    const db = getDb();
    db.chatHistory = db.chatHistory.filter((c) => c.userId !== userId);
    saveDb();
    res.json({ workspace: getWorkspaceForUser(userId) });
  });

  // Frontend serving (Vite dev middleware in dev, dist/ static in production)
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      if (req.originalUrl.startsWith('/api')) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(process.cwd(), 'index.html');
        let template = fs.readFileSync(indexPath, 'utf-8');
        template = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerCompass AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
