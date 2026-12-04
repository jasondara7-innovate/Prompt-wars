import { GoogleGenAI, Type } from '@google/genai';
import type {
  BookmarkRecord,
  CareerOption,
  ChatMessageRecord,
  CourseRecord,
  DiscoveryAnswers,
  MilestoneRecord,
  OpportunityRecord,
  ProjectRecord,
  SkillRecord,
  StudentProfile,
  WeeklyPlanRecord,
} from '../shared/types.js';

const MODEL_NAME = 'gemini-4-hydrogen';

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim().length > 10 && key !== 'MY_GEMINI_API_KEY');
}

function getClient(): GoogleGenAI {
  if (!isGeminiConfigured()) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please add a valid Gemini API key in Settings > Secrets to run live AI features.'
    );
  }
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function parseJsonResponse<T>(rawText: string | undefined, fallbackMsg: string): T {
  if (!rawText) {
    throw new Error(fallbackMsg);
  }
  try {
    return JSON.parse(rawText.trim()) as T;
  } catch {
    throw new Error('AI returned malformed structured data. Please try again.');
  }
}

export async function analyzeCareerDiscoveryWithAI(
  profile: StudentProfile,
  answers: DiscoveryAnswers
): Promise<{
  summary: string;
  disclaimer: string;
  careers: Omit<CareerOption, 'id'>[];
  alternatives: { title: string; reason: string }[];
}> {
  const ai = getClient();
  const prompt = `Analyze this student profile and career discovery assessment to recommend 5 suitable career paths and 3 alternative adjacent paths.

Student Profile:
- Name: ${profile.fullName}
- Education Level: ${profile.educationLevel}
- Current Stream: ${profile.stream || 'Undecided'}
- Interests: ${profile.interests.join(', ') || 'Exploring'}
- Favorite Subjects: ${profile.favoriteSubjects.join(', ') || 'General'}
- Current Skills: ${profile.currentSkills.join(', ') || 'Beginner'}
- Stated Career Goals: ${profile.careerGoals || 'Exploring options'}
- Preferred Learning Style: ${profile.preferredLearningStyle}

Discovery Assessment Responses:
- Enjoyed Activities: ${answers.enjoyedActivities.join(', ')}
- Favorite Subjects: ${answers.favoriteSubjects.join(', ')}
- Working Preference: ${answers.workStyle}
- Problem-Solving Preference: ${answers.problemPreference}
- Desired Impact: ${answers.impactGoal}
- Weekly Study Availability: ${answers.weeklyHours}
- Additional Notes: ${answers.additionalNotes || 'None'}

Guidelines:
1. Tailor advice specifically to their current stage (${profile.educationLevel}), e.g. if Class 10, explicitly recommend high school stream/subject choices (such as Science with Mathematics/CS, Commerce with Math, etc.) as part of streamAdvice.
2. Never claim these recommendations are deterministic aptitude predictions or guaranteed outcomes; frame them as exploratory starting points.
3. Be concrete, realistic, and encouraging.`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction:
        'You are CareerCompass AI, an evidence-based student career counselor guiding learners from Class 10 through college to their first role. Return valid JSON matching the schema.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          disclaimer: { type: Type.STRING },
          careers: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                matchReason: { type: Type.STRING },
                dayInLife: { type: Type.STRING },
                requiredQualifications: { type: Type.ARRAY, items: { type: Type.STRING } },
                coreSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                entryOpportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
                possiblePaths: { type: Type.ARRAY, items: { type: Type.STRING } },
                streamAdvice: { type: Type.STRING },
              },
              required: [
                'title',
                'matchReason',
                'dayInLife',
                'requiredQualifications',
                'coreSkills',
                'entryOpportunities',
                'possiblePaths',
                'streamAdvice',
              ],
            },
          },
          alternatives: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                reason: { type: Type.STRING },
              },
              required: ['title', 'reason'],
            },
          },
        },
        required: ['summary', 'disclaimer', 'careers', 'alternatives'],
      },
    },
  });

  return parseJsonResponse(response.text, 'Failed to generate career discovery analysis.');
}

export async function generateRoadmapWithAI(
  profile: StudentProfile,
  careerTitle: string,
  completedMilestones: MilestoneRecord[] = []
): Promise<{
  summary: string;
  milestones: Array<{
    stage: 'beginner' | 'intermediate' | 'advanced';
    category: 'education' | 'skills' | 'certification' | 'project' | 'internship' | 'career';
    title: string;
    description: string;
    estimatedDuration: string;
  }>;
  skills: Array<{
    name: string;
    category: string;
    targetLevel: string;
  }>;
  courses: Array<{
    title: string;
    provider: string;
    url: string;
    difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
    duration: string;
    description: string;
    skillTag: string;
  }>;
}> {
  const ai = getClient();
  const completedText =
    completedMilestones.length > 0
      ? `Already completed milestones (do not repeat these, build on them): ${completedMilestones
          .map((m) => m.title)
          .join('; ')}`
      : 'No milestones completed yet.';

  const prompt = `Create a complete, realistic 3-stage career roadmap (4 milestones per stage: beginner, intermediate, advanced = 12 total) for a student pursuing "${careerTitle}".

Student Profile:
- Education Level: ${profile.educationLevel}
- Stream: ${profile.stream || 'Exploring'}
- Current Skills: ${profile.currentSkills.join(', ') || 'Starting fresh'}
- Learning Style: ${profile.preferredLearningStyle}
- ${completedText}

Also generate:
- 6 core skills to master (with category and targetLevel).
- 5 free, legitimate learning courses/resources. CRITICAL URL RULE: Only use verified, well-known official free educational URLs such as:
  - https://cs50.harvard.edu/x/
  - https://cs50.harvard.edu/python/
  - https://www.freecodecamp.org/learn
  - https://www.khanacademy.org/computing
  - https://www.khanacademy.org/math
  - https://www.kaggle.com/learn
  - https://developer.mozilla.org/en-US/docs/Learn_web_development
  - https://roadmap.sh/
  - https://nptel.ac.in/
  - https://ocw.mit.edu/
  - https://skillsbuild.org/
  - https://www.theodinproject.com/
  - https://web.dev/learn
  Never invent deep-link URLs or fake course pages.`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction:
        'You are CareerCompass AI roadmap architect. Output structured, realistic, stage-appropriate educational and career milestones.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          milestones: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                stage: { type: Type.STRING, enum: ['beginner', 'intermediate', 'advanced'] },
                category: {
                  type: Type.STRING,
                  enum: ['education', 'skills', 'certification', 'project', 'internship', 'career'],
                },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                estimatedDuration: { type: Type.STRING },
              },
              required: ['stage', 'category', 'title', 'description', 'estimatedDuration'],
            },
          },
          skills: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                category: { type: Type.STRING },
                targetLevel: { type: Type.STRING },
              },
              required: ['name', 'category', 'targetLevel'],
            },
          },
          courses: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                provider: { type: Type.STRING },
                url: { type: Type.STRING },
                difficulty: { type: Type.STRING, enum: ['Beginner', 'Intermediate', 'Advanced'] },
                duration: { type: Type.STRING },
                description: { type: Type.STRING },
                skillTag: { type: Type.STRING },
              },
              required: ['title', 'provider', 'url', 'difficulty', 'duration', 'description', 'skillTag'],
            },
          },
        },
        required: ['summary', 'milestones', 'skills', 'courses'],
      },
    },
  });

  return parseJsonResponse(response.text, 'Failed to generate personalized roadmap.');
}

export async function generateProjectsWithAI(
  profile: StudentProfile,
  skills: SkillRecord[],
  careerTitle: string
): Promise<{
  projects: Array<{
    title: string;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    technologies: string[];
    expectedOutcome: string;
    estimatedDuration: string;
    description: string;
    implementationPlan: string[];
    githubChecklist: string[];
  }>;
}> {
  const ai = getClient();
  const prompt = `Recommend 6 practical portfolio projects (2 beginner, 2 intermediate, 2 advanced) for a student pursuing "${careerTitle}".
Student Education Level: ${profile.educationLevel}
Tracked Skills: ${skills.map((s) => `${s.name} (${s.progressPct}%)`).join(', ') || profile.currentSkills.join(', ')}

Each project must include a step-by-step implementationPlan (4-5 concrete steps) and a githubChecklist (3-4 GitHub portfolio best practices like README structure, screenshots, tests, and commit hygiene).`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction:
        'You are CareerCompass AI project mentor. Design realistic, resume-worthy engineering & career projects tailored to the student level.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          projects: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                difficulty: { type: Type.STRING, enum: ['beginner', 'intermediate', 'advanced'] },
                technologies: { type: Type.ARRAY, items: { type: Type.STRING } },
                expectedOutcome: { type: Type.STRING },
                estimatedDuration: { type: Type.STRING },
                description: { type: Type.STRING },
                implementationPlan: { type: Type.ARRAY, items: { type: Type.STRING } },
                githubChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: [
                'title',
                'difficulty',
                'technologies',
                'expectedOutcome',
                'estimatedDuration',
                'description',
                'implementationPlan',
                'githubChecklist',
              ],
            },
          },
        },
        required: ['projects'],
      },
    },
  });

  return parseJsonResponse(response.text, 'Failed to generate project recommendations.');
}

export interface AgentContextInput {
  profile: StudentProfile;
  milestones: MilestoneRecord[];
  skills: SkillRecord[];
  courses: CourseRecord[];
  projects: ProjectRecord[];
  bookmarks: BookmarkRecord[];
  opportunities: OpportunityRecord[];
  weeklyPlan: WeeklyPlanRecord | null;
}

export async function generateWeeklyActionPlanWithAI(
  ctx: AgentContextInput
): Promise<{
  weekLabel: string;
  focusTheme: string;
  nextBestAction: string;
  skillGaps: string[];
  codingChallenge: string;
  tasks: Array<{
    day: string;
    title: string;
    category: string;
    durationMinutes: number;
  }>;
}> {
  const ai = getClient();
  const completedMilestones = ctx.milestones.filter((m) => m.status === 'completed').map((m) => m.title);
  const pendingMilestones = ctx.milestones.filter((m) => m.status !== 'completed').slice(0, 5).map((m) => m.title);

  const prompt = `Generate a personalized 7-day weekly action plan, missing skill gaps, practical coding/domain challenge, and single "Next Best Action" for this student.

Profile: ${ctx.profile.fullName}, ${ctx.profile.educationLevel}, Stream: ${ctx.profile.stream}, Goal: ${ctx.profile.selectedCareerTitle || ctx.profile.careerGoals}
Learning Style: ${ctx.profile.preferredLearningStyle}
Completed Milestones: ${completedMilestones.join('; ') || 'None yet'}
Upcoming Milestones: ${pendingMilestones.join('; ') || 'Not yet set'}
Skills Progress: ${ctx.skills.map((s) => `${s.name}: ${s.progressPct}%`).join(', ') || 'None tracked yet'}
Active Projects: ${ctx.projects.filter((p) => p.status === 'in_progress' || p.status === 'saved').map((p) => p.title).join(', ') || 'None active'}

Provide 5-7 concrete tasks spread across the week (Monday to Sunday), realistic durations (25-90 mins) suitable for a student.`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction:
        'You are the student’s Personal AI Career Agent. Be specific, practical, and aligned with their education stage.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          weekLabel: { type: Type.STRING },
          focusTheme: { type: Type.STRING },
          nextBestAction: { type: Type.STRING },
          skillGaps: { type: Type.ARRAY, items: { type: Type.STRING } },
          codingChallenge: { type: Type.STRING },
          tasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                day: { type: Type.STRING },
                title: { type: Type.STRING },
                category: { type: Type.STRING },
                durationMinutes: { type: Type.INTEGER },
              },
              required: ['day', 'title', 'category', 'durationMinutes'],
            },
          },
        },
        required: ['weekLabel', 'focusTheme', 'nextBestAction', 'skillGaps', 'codingChallenge', 'tasks'],
      },
    },
  });

  return parseJsonResponse(response.text, 'Failed to generate weekly action plan.');
}

export async function chatWithCareerAgent(
  ctx: AgentContextInput,
  history: ChatMessageRecord[],
  userMessage: string
): Promise<{
  reply: string;
  suggestedActions: string[];
}> {
  const ai = getClient();
  const completedCount = ctx.milestones.filter((m) => m.status === 'completed').length;
  const totalCount = ctx.milestones.length;
  const bookmarkedTitles = ctx.bookmarks
    .map((b) => ctx.opportunities.find((o) => o.id === b.opportunityId)?.title)
    .filter(Boolean);

  const systemContext = `You are the Personal AI Career Agent inside CareerCompass AI.
You know the student's live workspace context:
- Name: ${ctx.profile.fullName}
- Education Level: ${ctx.profile.educationLevel}
- Stream: ${ctx.profile.stream || 'Undecided'}
- Selected Career Goal: ${ctx.profile.selectedCareerTitle || ctx.profile.careerGoals || 'Exploring'}
- Interests: ${ctx.profile.interests.join(', ')}
- Favorite Subjects: ${ctx.profile.favoriteSubjects.join(', ')}
- Roadmap Progress: ${completedCount}/${totalCount} milestones completed
- Next Pending Milestones: ${ctx.milestones.filter((m) => m.status !== 'completed').slice(0, 3).map((m) => `${m.title} (${m.stage})`).join('; ') || 'None'}
- Tracked Skills: ${ctx.skills.map((s) => `${s.name} (${s.progressPct}%, ${s.status})`).join(', ') || 'None'}
- Active/Saved Projects: ${ctx.projects.filter((p) => p.status !== 'recommended').map((p) => `${p.title} [${p.status}]`).join(', ') || 'None'}
- Bookmarked Opportunities: ${bookmarkedTitles.join(', ') || 'None'}
- Current Weekly Focus: ${ctx.weeklyPlan?.focusTheme || 'Not generated yet'}

Rules:
1. Reference the student's actual profile, progress, and stage accurately.
2. Keep the student in control of major decisions—offer clear options and trade-offs rather than dictating.
3. Never invent fake internship deadlines or fabricated URLs.
4. Return a clear, helpful response and 3 short clickable follow-up prompts/actions.`;

  const recentHistory = history.slice(-8).map((m) => `${m.role === 'user' ? 'Student' : 'Agent'}: ${m.content}`).join('\n');

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `${recentHistory ? `Recent Conversation:\n${recentHistory}\n\n` : ''}Student Question: ${userMessage}`,
    config: {
      systemInstruction: systemContext,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: { type: Type.STRING },
          suggestedActions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ['reply', 'suggestedActions'],
      },
    },
  });

  return parseJsonResponse(response.text, 'Failed to get response from Career Agent.');
}
