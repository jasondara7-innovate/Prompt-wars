export type EducationLevel =
  | 'Class 10'
  | 'Class 11-12 / Intermediate'
  | 'Undergraduate / College'
  | 'Graduate / Early Career';

export type LearningStyle =
  | 'Hands-on Projects'
  | 'Visual & Video Courses'
  | 'Structured Reading & Docs'
  | 'Interactive Challenges';

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  isDemo?: boolean;
  createdAt: string;
}

export interface StudentProfile {
  userId: string;
  fullName: string;
  educationLevel: EducationLevel;
  stream: string;
  interests: string[];
  favoriteSubjects: string[];
  currentSkills: string[];
  careerGoals: string;
  preferredLearningStyle: LearningStyle;
  selectedCareerTitle: string;
  targetTimeline: string;
  bio: string;
  avatarUrl: string;
  onboardingCompleted: boolean;
  updatedAt: string;
}

export interface DiscoveryAnswers {
  enjoyedActivities: string[];
  favoriteSubjects: string[];
  workStyle: string;
  problemPreference: string;
  impactGoal: string;
  weeklyHours: string;
  additionalNotes: string;
}

export interface AssessmentRecord {
  id: string;
  userId: string;
  answers: DiscoveryAnswers;
  createdAt: string;
}

export interface CareerOption {
  id: string;
  title: string;
  matchReason: string;
  dayInLife: string;
  requiredQualifications: string[];
  coreSkills: string[];
  entryOpportunities: string[];
  possiblePaths: string[];
  streamAdvice: string;
}

export interface AlternativeCareer {
  title: string;
  reason: string;
}

export interface CareerRecommendationSet {
  id: string;
  userId: string;
  assessmentId: string;
  summary: string;
  disclaimer: string;
  careers: CareerOption[];
  alternatives: AlternativeCareer[];
  createdAt: string;
}

export interface RoadmapRecord {
  id: string;
  userId: string;
  careerTitle: string;
  educationLevel: string;
  summary: string;
  generatedAt: string;
  updatedAt: string;
}

export type MilestoneStage = 'beginner' | 'intermediate' | 'advanced';
export type MilestoneCategory =
  | 'education'
  | 'skills'
  | 'certification'
  | 'project'
  | 'internship'
  | 'career';
export type MilestoneStatus = 'pending' | 'in_progress' | 'completed';

export interface MilestoneRecord {
  id: string;
  userId: string;
  roadmapId: string;
  stage: MilestoneStage;
  category: MilestoneCategory;
  title: string;
  description: string;
  estimatedDuration: string;
  status: MilestoneStatus;
  order: number;
  completedAt: string | null;
}

export type SkillStatus = 'not_started' | 'learning' | 'practicing' | 'proficient';

export interface SkillRecord {
  id: string;
  userId: string;
  name: string;
  category: string;
  targetLevel: string;
  currentLevel: string;
  progressPct: number;
  status: SkillStatus;
  updatedAt: string;
}

export interface CourseRecord {
  id: string;
  userId: string;
  title: string;
  provider: string;
  url: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  description: string;
  skillTag: string;
  isVerifiedSource: boolean;
  completed: boolean;
  createdAt: string;
}

export type ProjectDifficulty = 'beginner' | 'intermediate' | 'advanced';
export type ProjectStatus = 'recommended' | 'saved' | 'in_progress' | 'completed';

export interface ProjectRecord {
  id: string;
  userId: string;
  title: string;
  difficulty: ProjectDifficulty;
  technologies: string[];
  expectedOutcome: string;
  estimatedDuration: string;
  description: string;
  implementationPlan: string[];
  githubChecklist: string[];
  status: ProjectStatus;
  repoUrl: string;
  createdAt: string;
  updatedAt: string;
}

export type OpportunityType =
  | 'hackathon'
  | 'internship'
  | 'scholarship'
  | 'competition'
  | 'workshop'
  | 'event';

export interface OpportunityRecord {
  id: string;
  title: string;
  type: OpportunityType;
  organizer: string;
  educationEligibility: string[];
  requiredSkills: string[];
  location: string;
  deadline: string;
  description: string;
  applicationUrl: string;
  isSample: boolean;
  verificationNote: string;
}

export interface BookmarkRecord {
  id: string;
  userId: string;
  opportunityId: string;
  status: 'saved' | 'applied';
  notes: string;
  createdAt: string;
}

export interface WeeklyTask {
  id: string;
  day: string;
  title: string;
  category: string;
  durationMinutes: number;
  completed: boolean;
}

export interface WeeklyPlanRecord {
  id: string;
  userId: string;
  weekLabel: string;
  focusTheme: string;
  nextBestAction: string;
  skillGaps: string[];
  codingChallenge: string;
  tasks: WeeklyTask[];
  createdAt: string;
}

export interface ChatMessageRecord {
  id: string;
  userId: string;
  role: 'user' | 'assistant';
  content: string;
  suggestedActions: string[];
  createdAt: string;
}

export interface WorkspacePayload {
  user: PublicUser;
  profile: StudentProfile;
  latestAssessment: AssessmentRecord | null;
  recommendations: CareerRecommendationSet | null;
  roadmap: RoadmapRecord | null;
  milestones: MilestoneRecord[];
  skills: SkillRecord[];
  courses: CourseRecord[];
  projects: ProjectRecord[];
  opportunities: OpportunityRecord[];
  bookmarks: BookmarkRecord[];
  weeklyPlan: WeeklyPlanRecord | null;
  chatHistory: ChatMessageRecord[];
  aiConfigured: boolean;
}
