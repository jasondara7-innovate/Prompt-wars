import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  AssessmentRecord,
  BookmarkRecord,
  CareerRecommendationSet,
  ChatMessageRecord,
  CourseRecord,
  MilestoneRecord,
  OpportunityRecord,
  ProjectRecord,
  PublicUser,
  RoadmapRecord,
  SkillRecord,
  StudentProfile,
  WeeklyPlanRecord,
} from '../shared/types.js';
import { hashPassword } from './auth.js';

export interface StoredUser extends PublicUser {
  passwordHash: string;
  salt: string;
}

export interface DatabaseSchema {
  users: StoredUser[];
  studentProfiles: StudentProfile[];
  assessments: AssessmentRecord[];
  careerRecommendations: CareerRecommendationSet[];
  roadmaps: RoadmapRecord[];
  milestones: MilestoneRecord[];
  skills: SkillRecord[];
  courses: CourseRecord[];
  projects: ProjectRecord[];
  opportunities: OpportunityRecord[];
  bookmarks: BookmarkRecord[];
  weeklyPlans: WeeklyPlanRecord[];
  chatHistory: ChatMessageRecord[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'careercompass.json');

export const DEMO_USER_ID = 'demo-student-arjun';
export const DEMO_USER_EMAIL = 'arjun.class10@careercompass.demo';

function uid(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(6).toString('hex')}`;
}

function createInitialOpportunities(): OpportunityRecord[] {
  return [
    {
      id: 'opp-sih',
      title: 'Smart India Hackathon (SIH)',
      type: 'hackathon',
      organizer: 'Ministry of Education Innovation Cell',
      educationEligibility: ['Class 10', 'Class 11-12 / Intermediate', 'Undergraduate / College'],
      requiredSkills: ['Problem Solving', 'Python', 'Web Development', 'Teamwork'],
      location: 'India · Hybrid & Regional Centers',
      deadline: 'Annual Cycle (Verify on portal)',
      description:
        'Nationwide innovation hackathon where student teams build software and hardware prototypes for real-world civic and industry challenges.',
      applicationUrl: 'https://www.sih.gov.in/',
      isSample: false,
      verificationNote: 'Official program portal — check current season dates directly.',
    },
    {
      id: 'opp-mlh',
      title: 'Major League Hacking (MLH) Student Hackathons',
      type: 'hackathon',
      organizer: 'Major League Hacking',
      educationEligibility: ['Class 10', 'Class 11-12 / Intermediate', 'Undergraduate / College'],
      requiredSkills: ['HTML/CSS', 'JavaScript', 'Python', 'Git'],
      location: 'Global · Online & In-Person',
      deadline: 'Rolling Weekend Events',
      description:
        'Beginner-friendly weekend hackathons open to high school and university learners with workshops, mentors, and starter tracks.',
      applicationUrl: 'https://mlh.io/seasons/2025/events',
      isSample: false,
      verificationNote: 'Official MLH season directory — live upcoming weekend events.',
    },
    {
      id: 'opp-kaggle',
      title: 'Kaggle Getting Started & Featured Competitions',
      type: 'competition',
      organizer: 'Kaggle',
      educationEligibility: [
        'Class 10',
        'Class 11-12 / Intermediate',
        'Undergraduate / College',
        'Graduate / Early Career',
      ],
      requiredSkills: ['Python', 'Data Analysis', 'Mathematics', 'Machine Learning'],
      location: 'Global · Remote',
      deadline: 'Ongoing & Monthly Challenges',
      description:
        'Practice applied data science and machine learning on structured datasets, starting with beginner Titanic & Housing Price tracks.',
      applicationUrl: 'https://www.kaggle.com/competitions',
      isSample: false,
      verificationNote: 'Official Kaggle platform — verify competition end dates on site.',
    },
    {
      id: 'opp-gsoc',
      title: 'Google Summer of Code (GSoC)',
      type: 'internship',
      organizer: 'Google Open Source',
      educationEligibility: ['Undergraduate / College', 'Graduate / Early Career'],
      requiredSkills: ['Git', 'Python', 'JavaScript', 'Open Source'],
      location: 'Global · Remote',
      deadline: 'Annual Spring Application Window',
      description:
        'Global program pairing university students and open-source newcomers with mentoring organizations for a 12-week coding contribution.',
      applicationUrl: 'https://summerofcode.withgoogle.com/',
      isSample: false,
      verificationNote: 'Official GSoC portal — eligible once 18+ and enrolled or open-source newcomer.',
    },
    {
      id: 'opp-nasa',
      title: 'NASA International Space Apps Challenge',
      type: 'hackathon',
      organizer: 'NASA & Partner Space Agencies',
      educationEligibility: [
        'Class 10',
        'Class 11-12 / Intermediate',
        'Undergraduate / College',
        'Graduate / Early Career',
      ],
      requiredSkills: ['Problem Solving', 'Data Visualization', 'Python', 'UI Design'],
      location: 'Global · Local & Virtual Hubs',
      deadline: 'Annual October Event',
      description:
        'Global collaborative hackathon addressing Earth observation, climate, and space exploration problems using open NASA datasets.',
      applicationUrl: 'https://www.spaceappschallenge.org/',
      isSample: false,
      verificationNote: 'Official Space Apps site — open to students under 18 with guardian consent.',
    },
    {
      id: 'opp-inspire',
      title: 'INSPIRE Scholarship for Higher Education (SHE)',
      type: 'scholarship',
      organizer: 'Department of Science & Technology',
      educationEligibility: ['Class 11-12 / Intermediate', 'Undergraduate / College'],
      requiredSkills: ['Mathematics', 'Science', 'Academic Excellence'],
      location: 'India · National Merit Program',
      deadline: 'Annual Post-Class 12 Window',
      description:
        'Merit-based scholarship supporting students pursuing undergraduate studies in natural and basic sciences after Class 12.',
      applicationUrl: 'https://online-inspire.gov.in/',
      isSample: false,
      verificationNote: 'Official DST INSPIRE portal — review exact merit cutoffs on site.',
    },
    {
      id: 'opp-cs50-puzzle',
      title: 'Harvard CS50x Puzzle Day',
      type: 'competition',
      organizer: 'Harvard University CS50',
      educationEligibility: ['Class 10', 'Class 11-12 / Intermediate', 'Undergraduate / College'],
      requiredSkills: ['Logical Thinking', 'Problem Solving', 'Teamwork'],
      location: 'Global · Online',
      deadline: 'Annual Spring Event',
      description:
        'Zero-coding-required logic and algorithmic puzzle competition designed for high schoolers and college beginners worldwide.',
      applicationUrl: 'https://cs50.harvard.edu/x/puzzles/',
      isSample: false,
      verificationNote: 'Official Harvard CS50 site.',
    },
    {
      id: 'opp-sample-hs-camp',
      title: 'Young AI & Python Builders Weekend Workshop (Sample)',
      type: 'workshop',
      organizer: 'CareerCompass Demo Partner',
      educationEligibility: ['Class 10', 'Class 11-12 / Intermediate'],
      requiredSkills: ['Mathematics', 'Python', 'Logic'],
      location: 'Remote · Live Cohort',
      deadline: 'Sample Listing · Rolling Demo',
      description:
        'Illustrative workshop designed for Class 10 students exploring Python fundamentals, linear equations in code, and building their first CLI study tool.',
      applicationUrl: 'https://www.freecodecamp.org/learn',
      isSample: true,
      verificationNote: 'Sample demonstration opportunity — links to freeCodeCamp curriculum.',
    },
    {
      id: 'opp-sample-intern',
      title: 'Summer Web & Data Engineering Intern Cohort (Sample)',
      type: 'internship',
      organizer: 'CareerCompass Demo Partner',
      educationEligibility: ['Undergraduate / College'],
      requiredSkills: ['TypeScript', 'React', 'SQL', 'Git'],
      location: 'Bengaluru / Remote Hybrid',
      deadline: 'Sample Listing · Illustrative',
      description:
        'Illustrative college-level engineering internship showcasing typical skill requirements for 2nd and 3rd-year B.Tech / CS students.',
      applicationUrl: 'https://roadmap.sh/',
      isSample: true,
      verificationNote: 'Sample demonstration opportunity — not a live job posting.',
    },
    {
      id: 'opp-sample-summit',
      title: 'High School STEM & Stream Selection Seminar (Sample)',
      type: 'event',
      organizer: 'CareerCompass Demo Partner',
      educationEligibility: ['Class 10', 'Class 11-12 / Intermediate'],
      requiredSkills: ['Career Planning', 'Mathematics'],
      location: 'Online Webinar',
      deadline: 'Sample Listing · Weekly Demo',
      description:
        'Illustrative orientation session helping Class 10 graduates compare Science (PCM), Commerce with Applied Math, and Computer Applications.',
      applicationUrl: 'https://www.khanacademy.org/computing',
      isSample: true,
      verificationNote: 'Sample demonstration opportunity — links to Khan Academy Computing.',
    },
  ];
}

export function buildDemoSeedForUser(userId: string): {
  profile: StudentProfile;
  assessment: AssessmentRecord;
  recommendationSet: CareerRecommendationSet;
  roadmap: RoadmapRecord;
  milestones: MilestoneRecord[];
  skills: SkillRecord[];
  courses: CourseRecord[];
  projects: ProjectRecord[];
  bookmarks: BookmarkRecord[];
  weeklyPlan: WeeklyPlanRecord;
  chatHistory: ChatMessageRecord[];
} {
  const now = new Date().toISOString();
  const assessmentId = `${userId}-assess-1`;
  const roadmapId = `${userId}-roadmap-1`;

  const profile: StudentProfile = {
    userId,
    fullName: 'Arjun Sharma',
    educationLevel: 'Class 10',
    stream: 'Choosing Class 11 Stream (Considering Science PCM + CS)',
    interests: ['Mathematics', 'Computers', 'Problem Solving', 'Artificial Intelligence'],
    favoriteSubjects: ['Mathematics', 'Computer Applications', 'Physics'],
    currentSkills: ['Basic Algebra', 'Scratch / Block Logic', 'Introductory Python'],
    careerGoals: 'Explore software engineering and AI from Class 10 through college to build impactful tech products.',
    preferredLearningStyle: 'Hands-on Projects',
    selectedCareerTitle: 'Software Engineer & AI Builder',
    targetTimeline: 'Class 11-12 -> B.Tech / B.Sc CS -> First Software/AI Role',
    bio: 'Completed Class 10 boards and planning my Class 11 stream, foundational coding skills, and beginner portfolio.',
    avatarUrl: '/src/assets/images/avatar_student_arjun_1796358799030.jpg',
    onboardingCompleted: true,
    updatedAt: now,
  };

  const assessment: AssessmentRecord = {
    id: assessmentId,
    userId,
    createdAt: now,
    answers: {
      enjoyedActivities: ['Solving math & logic puzzles', 'Building small scripts or web pages', 'Understanding how AI tools work'],
      favoriteSubjects: ['Mathematics', 'Computer Applications', 'Physics'],
      workStyle: 'Mix of independent deep focus and small collaborative team builds',
      problemPreference: 'Breaking complex systems into logical step-by-step solutions',
      impactGoal: 'Build software and intelligent tools that help students and everyday users',
      weeklyHours: '6–8 hours outside school',
      additionalNotes: 'Completed Class 10; deciding between PCM with Computer Science vs other combinations.',
    },
  };

  const recommendationSet: CareerRecommendationSet = {
    id: `${userId}-rec-1`,
    userId,
    assessmentId,
    createdAt: now,
    summary:
      'Your strong interest in Mathematics, logical problem-solving, and computers aligns well with technical engineering and quantitative computing pathways starting with Class 11 Science (PCM) + Computer Science.',
    disclaimer:
      'Demonstration insight: Career recommendations are exploratory guides based on your stated interests—never fixed aptitude verdicts or guaranteed career predictions.',
    careers: [
      {
        id: 'career-swe-ai',
        title: 'Software Engineer & AI Builder',
        matchReason:
          'Combines your enjoyment of Mathematics and computers with structured problem solving to design applications and intelligent features.',
        dayInLife:
          'Designing software modules, writing clean Python or TypeScript code, debugging logic, and integrating machine learning APIs or models.',
        requiredQualifications: [
          'Class 11–12 with Mathematics (PCM + Computer Science recommended)',
          'Undergraduate degree in Computer Science, Software Engineering, or Mathematics (or strong self-taught portfolio)',
        ],
        coreSkills: ['Python', 'Data Structures & Algorithms', 'Web Development', 'Git & GitHub', 'Linear Algebra & Probability'],
        entryOpportunities: ['High school coding clubs', 'Beginner hackathons (MLH, Space Apps)', 'College summer internships'],
        possiblePaths: ['Full-Stack Engineer', 'Applied AI Engineer', 'Systems Engineer', 'Tech Startup Founder'],
        streamAdvice:
          'Choose Science with Physics, Chemistry, Mathematics (PCM) and Computer Science in Class 11–12 to keep all engineering and CS degrees open.',
      },
      {
        id: 'career-ml-ds',
        title: 'Data Scientist & Machine Learning Engineer',
        matchReason:
          'Deeply leverages mathematical thinking, statistics, and programming to uncover patterns and train predictive systems.',
        dayInLife:
          'Cleaning datasets, exploring trends in Python notebooks, training models, and evaluating accuracy and fairness.',
        requiredQualifications: [
          'Strong Class 11–12 Mathematics (Calculus, Probability, Statistics)',
          'B.Tech / B.Sc in Data Science, CS, Statistics, or Mathematics',
        ],
        coreSkills: ['Python', 'Statistics & Probability', 'Pandas & NumPy', 'Machine Learning', 'SQL'],
        entryOpportunities: ['Kaggle Getting Started competitions', 'School science/data fairs', 'Undergraduate research assistantships'],
        possiblePaths: ['ML Engineer', 'Data Analyst', 'AI Research Scientist'],
        streamAdvice: 'Prioritize Mathematics + Computer Science or Statistics in Class 11–12.',
      },
      {
        id: 'career-product-eng',
        title: 'Product Engineer (Web & Mobile Apps)',
        matchReason:
          'Ideal if you enjoy seeing immediate visual results from your code while solving everyday user problems.',
        dayInLife:
          'Building interactive user interfaces, connecting backend APIs, testing user flows, and iterating on product feedback.',
        requiredQualifications: [
          'Any stream with strong logical skills (PCM or Commerce with Math keeps CS degrees accessible)',
          'Portfolio of deployed web or mobile projects',
        ],
        coreSkills: ['HTML/CSS', 'TypeScript & React', 'UI Architecture', 'APIs & Databases', 'Git'],
        entryOpportunities: ['Design & build hackathons', 'Open-source contributions', 'Startup engineering internships'],
        possiblePaths: ['Frontend Architect', 'Full-Stack Product Engineer', 'Technical Product Manager'],
        streamAdvice: 'Keep Mathematics in Class 11–12 to preserve university CS/engineering admission flexibility.',
      },
      {
        id: 'career-cyber',
        title: 'Cybersecurity & Systems Analyst',
        matchReason:
          'Appeals to puzzle solvers who like understanding how computers, networks, and code behave under stress.',
        dayInLife:
          'Auditing software configurations, analyzing network logs, practicing ethical security testing, and hardening systems.',
        requiredQualifications: [
          'Class 11–12 with Mathematics & Computer Science',
          'B.Tech/B.Sc in CS or Cybersecurity + foundational networking certifications',
        ],
        coreSkills: ['Linux Fundamentals', 'Networking', 'Python Scripting', 'Web Security', 'Operating Systems'],
        entryOpportunities: ['PicoCTF & beginner Capture-The-Flag contests', 'College cybersecurity clubs'],
        possiblePaths: ['Security Engineer', 'Cloud Security Architect', 'Penetration Tester'],
        streamAdvice: 'PCM + Computer Science provides the strongest mathematical and systems foundation.',
      },
      {
        id: 'career-quant-fin',
        title: 'Computational Finance & Quantitative Analyst',
        matchReason:
          'Merges high-level mathematics and computer programming to model markets, risk, and financial systems.',
        dayInLife:
          'Writing mathematical simulations in Python, analyzing time-series data, and validating quantitative models.',
        requiredQualifications: [
          'Class 11–12 with Mathematics (PCM or Commerce with Core Mathematics)',
          'Degree in Mathematics, Economics, Statistics, or Computer Science',
        ],
        coreSkills: ['Probability & Calculus', 'Python', 'Financial Modeling', 'SQL', 'Algorithms'],
        entryOpportunities: ['Math Olympiads', 'Data modeling challenges', 'Quantitative research internships'],
        possiblePaths: ['Quantitative Researcher', 'FinTech Software Engineer', 'Risk Analyst'],
        streamAdvice: 'Ensure Core Mathematics is in your Class 11 subject combination.',
      },
    ],
    alternatives: [
      {
        title: 'UX Engineer & Interactive Designer',
        reason: 'Blends problem solving with visual communication and human-centered product design.',
      },
      {
        title: 'Robotics & Embedded Systems Engineer',
        reason: 'Connects Physics, Mathematics, and programming to real-world hardware and sensors.',
      },
      {
        title: 'Technical Educator & EdTech Builder',
        reason: 'Combines deep technical mastery with clear explanation tools for other students.',
      },
    ],
  };

  const roadmap: RoadmapRecord = {
    id: roadmapId,
    userId,
    careerTitle: 'Software Engineer & AI Builder',
    educationLevel: 'Class 10 -> College -> First Job',
    summary:
      'A three-stage progression starting from Class 11 stream selection and Python fundamentals, advancing through undergraduate CS projects and hackathons, and finishing with internship and placement readiness.',
    generatedAt: now,
    updatedAt: now,
  };

  const milestones: MilestoneRecord[] = [
    {
      id: `${userId}-ms-1`,
      userId,
      roadmapId,
      stage: 'beginner',
      category: 'education',
      title: 'Finalize Class 11 Stream (PCM + Computer Science)',
      description:
        'Confirm Physics, Chemistry, Mathematics, and Computer Science (or IP) so all engineering and CS university tracks remain open.',
      estimatedDuration: '2 weeks',
      status: 'completed',
      order: 1,
      completedAt: now,
    },
    {
      id: `${userId}-ms-2`,
      userId,
      roadmapId,
      stage: 'beginner',
      category: 'skills',
      title: 'Master Python Core Syntax, Loops & Functions',
      description:
        'Complete foundational Python exercises covering variables, conditionals, loops, lists, dictionaries, and basic problem solving.',
      estimatedDuration: '4 weeks',
      status: 'completed',
      order: 2,
      completedAt: now,
    },
    {
      id: `${userId}-ms-3`,
      userId,
      roadmapId,
      stage: 'beginner',
      category: 'skills',
      title: 'Learn Git, GitHub & Command-Line Basics',
      description:
        'Create a clean GitHub profile, learn git init/commit/push, and publish your first documented repository.',
      estimatedDuration: '2 weeks',
      status: 'in_progress',
      order: 3,
      completedAt: null,
    },
    {
      id: `${userId}-ms-4`,
      userId,
      roadmapId,
      stage: 'beginner',
      category: 'project',
      title: 'Build & Ship a Student Study Planner CLI/Web App',
      description:
        'Apply basic programming logic to build a functional tool that solves a real daily problem for Class 11 students.',
      estimatedDuration: '3 weeks',
      status: 'pending',
      order: 4,
      completedAt: null,
    },
    {
      id: `${userId}-ms-5`,
      userId,
      roadmapId,
      stage: 'intermediate',
      category: 'skills',
      title: 'Build Data Structures & Algorithms Foundation',
      description:
        'Practice arrays, hash maps, recursion, trees, and sorting alongside Class 11–12 Mathematics (combinatorics & functions).',
      estimatedDuration: '12 weeks',
      status: 'pending',
      order: 5,
      completedAt: null,
    },
    {
      id: `${userId}-ms-6`,
      userId,
      roadmapId,
      stage: 'intermediate',
      category: 'certification',
      title: 'Complete Harvard CS50x or CS50P Certificate Track',
      description:
        'Finish structured computer science problem sets to deepen algorithmic thinking and systems understanding.',
      estimatedDuration: '10 weeks',
      status: 'pending',
      order: 6,
      completedAt: null,
    },
    {
      id: `${userId}-ms-7`,
      userId,
      roadmapId,
      stage: 'intermediate',
      category: 'project',
      title: 'Build a Full-Stack Web App with AI API Integration',
      description:
        'Create a React + Node/Express application connected to a database and a structured AI endpoint, deployed live.',
      estimatedDuration: '6 weeks',
      status: 'pending',
      order: 7,
      completedAt: null,
    },
    {
      id: `${userId}-ms-8`,
      userId,
      roadmapId,
      stage: 'intermediate',
      category: 'education',
      title: 'Prepare for Engineering / CS University Admissions',
      description:
        'Balance Class 12 board mastery and entrance test preparation while maintaining a steady 2-hour weekly coding habit.',
      estimatedDuration: 'Ongoing (Class 12)',
      status: 'pending',
      order: 8,
      completedAt: null,
    },
    {
      id: `${userId}-ms-9`,
      userId,
      roadmapId,
      stage: 'advanced',
      category: 'project',
      title: 'Build an Applied Machine Learning Capstone Project',
      description:
        'Train, evaluate, and deploy a real-world ML or LLM-powered tool with clear documentation and benchmarks.',
      estimatedDuration: '8 weeks',
      status: 'pending',
      order: 9,
      completedAt: null,
    },
    {
      id: `${userId}-ms-10`,
      userId,
      roadmapId,
      stage: 'advanced',
      category: 'internship',
      title: 'Participate in National Hackathons & Open Source',
      description:
        'Compete in Smart India Hackathon or MLH events and submit meaningful pull requests to open-source repositories.',
      estimatedDuration: '12 weeks',
      status: 'pending',
      order: 10,
      completedAt: null,
    },
    {
      id: `${userId}-ms-11`,
      userId,
      roadmapId,
      stage: 'advanced',
      category: 'internship',
      title: 'Complete a Software or AI Engineering Internship',
      description:
        'Apply with your GitHub portfolio and DSA fundamentals to gain production team experience during college summers.',
      estimatedDuration: '8–12 weeks',
      status: 'pending',
      order: 11,
      completedAt: null,
    },
    {
      id: `${userId}-ms-12`,
      userId,
      roadmapId,
      stage: 'advanced',
      category: 'career',
      title: 'Placement & First Engineering Role Preparation',
      description:
        'Conduct mock technical interviews, refine system design basics, and apply to graduate software & AI engineering roles.',
      estimatedDuration: '8 weeks',
      status: 'pending',
      order: 12,
      completedAt: null,
    },
  ];

  const skills: SkillRecord[] = [
    {
      id: `${userId}-sk-1`,
      userId,
      name: 'Python Programming',
      category: 'Programming',
      targetLevel: 'Proficient',
      currentLevel: 'Practicing',
      progressPct: 65,
      status: 'practicing',
      updatedAt: now,
    },
    {
      id: `${userId}-sk-2`,
      userId,
      name: 'Logic & Problem Solving',
      category: 'Core CS',
      targetLevel: 'Proficient',
      currentLevel: 'Practicing',
      progressPct: 72,
      status: 'practicing',
      updatedAt: now,
    },
    {
      id: `${userId}-sk-3`,
      userId,
      name: 'Git & GitHub',
      category: 'Developer Tools',
      targetLevel: 'Practicing',
      currentLevel: 'Learning',
      progressPct: 40,
      status: 'learning',
      updatedAt: now,
    },
    {
      id: `${userId}-sk-4`,
      userId,
      name: 'HTML, CSS & JavaScript',
      category: 'Web Engineering',
      targetLevel: 'Practicing',
      currentLevel: 'Learning',
      progressPct: 35,
      status: 'learning',
      updatedAt: now,
    },
    {
      id: `${userId}-sk-5`,
      userId,
      name: 'Mathematics for CS & AI',
      category: 'Mathematics',
      targetLevel: 'Proficient',
      currentLevel: 'Learning',
      progressPct: 55,
      status: 'learning',
      updatedAt: now,
    },
    {
      id: `${userId}-sk-6`,
      userId,
      name: 'Machine Learning Basics',
      category: 'Artificial Intelligence',
      targetLevel: 'Learning',
      currentLevel: 'Not Started',
      progressPct: 10,
      status: 'not_started',
      updatedAt: now,
    },
  ];

  const courses: CourseRecord[] = [
    {
      id: `${userId}-crs-1`,
      userId,
      title: 'CS50’s Introduction to Programming with Python',
      provider: 'Harvard CS50 (Free OpenCourseWare)',
      url: 'https://cs50.harvard.edu/python/',
      difficulty: 'Beginner',
      duration: '10 weeks self-paced',
      description: 'Learn functions, exceptions, unit tests, file I/O, and object-oriented Python from scratch.',
      skillTag: 'Python Programming',
      isVerifiedSource: true,
      completed: false,
      createdAt: now,
    },
    {
      id: `${userId}-crs-2`,
      userId,
      title: 'CS50x: Introduction to Computer Science',
      provider: 'Harvard University',
      url: 'https://cs50.harvard.edu/x/',
      difficulty: 'Beginner',
      duration: '12 weeks self-paced',
      description: 'Foundational computer science thinking, algorithms, C, Python, SQL, and web engineering.',
      skillTag: 'Logic & Problem Solving',
      isVerifiedSource: true,
      completed: false,
      createdAt: now,
    },
    {
      id: `${userId}-crs-3`,
      userId,
      title: 'Responsive Web Design & JavaScript Foundations',
      provider: 'freeCodeCamp',
      url: 'https://www.freecodecamp.org/learn',
      difficulty: 'Beginner',
      duration: 'Self-paced interactive',
      description: 'Hands-on browser exercises building web pages, layouts, and JavaScript algorithms.',
      skillTag: 'HTML, CSS & JavaScript',
      isVerifiedSource: true,
      completed: false,
      createdAt: now,
    },
    {
      id: `${userId}-crs-4`,
      userId,
      title: 'Linear Algebra & Calculus Foundations',
      provider: 'Khan Academy',
      url: 'https://www.khanacademy.org/math',
      difficulty: 'Intermediate',
      duration: 'Ongoing Class 11–12',
      description: 'Essential vectors, matrices, probability, and calculus used directly in machine learning.',
      skillTag: 'Mathematics for CS & AI',
      isVerifiedSource: true,
      completed: false,
      createdAt: now,
    },
    {
      id: `${userId}-crs-5`,
      userId,
      title: 'Intro to Machine Learning & Python Micro-Courses',
      provider: 'Kaggle Learn',
      url: 'https://www.kaggle.com/learn',
      difficulty: 'Intermediate',
      duration: '4–6 hours per module',
      description: 'Practical notebooks covering Pandas, data visualization, and your first scikit-learn models.',
      skillTag: 'Machine Learning Basics',
      isVerifiedSource: true,
      completed: false,
      createdAt: now,
    },
  ];

  const projects: ProjectRecord[] = [
    {
      id: `${userId}-prj-1`,
      userId,
      title: 'Class 11 Study & Subject Balance Calculator',
      difficulty: 'beginner',
      technologies: ['Python', 'JSON Storage', 'CLI / Terminal'],
      expectedOutcome: 'Working command-line tool that tracks weekly study hours across Math, Physics, and Coding.',
      estimatedDuration: '1–2 weeks',
      description:
        'A beginner-friendly Python application that helps you log daily study sessions, compute weekly subject balance, and export summaries.',
      implementationPlan: [
        'Design a clean data structure for subjects, target hours, and daily logs.',
        'Write Python functions to add sessions and persist logs to a local JSON file.',
        'Compute percentages and highlight under-studied subjects.',
        'Add unit tests and a clear README on GitHub.',
      ],
      githubChecklist: [
        'Include a clear README explaining why you built it and how to run it',
        'Add sample terminal output screenshots',
        'Write at least 5 meaningful commit messages',
      ],
      status: 'in_progress',
      repoUrl: '',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `${userId}-prj-2`,
      userId,
      title: 'Personal Math Formula & Flashcard Web App',
      difficulty: 'beginner',
      technologies: ['HTML', 'CSS', 'JavaScript'],
      expectedOutcome: 'Interactive browser quiz app for Class 11 trigonometry, quadratics, and CS concepts.',
      estimatedDuration: '2 weeks',
      description:
        'Build a fast client-side flashcard app with spaced repetition status toggles and clean dark-mode layout.',
      implementationPlan: [
        'Structure card decks in a JavaScript array by topic.',
        'Build card flip animations and score counters.',
        'Add topic filtering and keyboard navigation.',
        'Deploy using GitHub Pages and link it on your portfolio.',
      ],
      githubChecklist: [
        'Host a live preview link via GitHub Pages',
        'Document features and future improvements in README.md',
        'Organize HTML, CSS, and JS files cleanly',
      ],
      status: 'saved',
      repoUrl: '',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `${userId}-prj-3`,
      userId,
      title: 'Student Dataset Explorer & Grade Trend Visualizer',
      difficulty: 'intermediate',
      technologies: ['Python', 'Pandas', 'Matplotlib / React'],
      expectedOutcome: 'Interactive analytical dashboard uncovering study-time vs quiz-score patterns.',
      estimatedDuration: '3–4 weeks',
      description:
        'Load public education datasets, clean missing rows, calculate correlations, and display readable visual charts.',
      implementationPlan: [
        'Choose an open student performance dataset from Kaggle.',
        'Clean and summarize columns using Pandas.',
        'Generate 3 insight charts answering clear questions.',
        'Write an analytical summary in Markdown.',
      ],
      githubChecklist: [
        'Keep notebook cells cleanly ordered and annotated',
        'Cite the open dataset source properly',
        'Summarize top 3 findings in the repository README',
      ],
      status: 'recommended',
      repoUrl: '',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `${userId}-prj-4`,
      userId,
      title: 'AI-Assisted Doubt & Concept Summarizer API',
      difficulty: 'advanced',
      technologies: ['TypeScript', 'Node.js', 'Express', 'Gemini API'],
      expectedOutcome: 'Deployed full-stack app turning textbook notes into practice questions safely via backend API.',
      estimatedDuration: '4–6 weeks',
      description:
        'Build a full-stack web app that accepts study notes, calls a server-side Gemini endpoint with structured JSON output, and generates quizzes.',
      implementationPlan: [
        'Set up Express backend with input validation and rate limiting.',
        'Design structured JSON schema for quiz questions and explanations.',
        'Build React UI for pasting notes and taking interactive quizzes.',
        'Write documentation explaining architecture and API safety.',
      ],
      githubChecklist: [
        'Never commit .env secrets—include .env.example',
        'Add an architecture diagram to README.md',
        'Include setup instructions so anyone can run it locally',
      ],
      status: 'recommended',
      repoUrl: '',
      createdAt: now,
      updatedAt: now,
    },
  ];

  const bookmarks: BookmarkRecord[] = [
    {
      id: `${userId}-bm-1`,
      userId,
      opportunityId: 'opp-cs50-puzzle',
      status: 'saved',
      notes: 'Great zero-prerequisite logic event to try with classmates.',
      createdAt: now,
    },
    {
      id: `${userId}-bm-2`,
      userId,
      opportunityId: 'opp-mlh',
      status: 'saved',
      notes: 'Explore a beginner weekend hackathon after finishing Python functions.',
      createdAt: now,
    },
  ];

  const weeklyPlan: WeeklyPlanRecord = {
    id: `${userId}-wp-1`,
    userId,
    weekLabel: 'Current Week · Class 10 -> 11 Transition',
    focusTheme: 'GitHub Portfolio Setup & Python Problem-Solving Consistency',
    nextBestAction:
      'Complete Git & GitHub basics and push your Study Balance Calculator starter code to your first public repository.',
    skillGaps: [
      'Version control workflow (Git commits & READMEs)',
      'Front-end fundamentals (HTML/CSS/JS) to visualize Python outputs',
      'Applied probability & functions bridging Class 10 math to CS',
    ],
    codingChallenge:
      'Write a Python function `plan_study_week(subjects, total_hours)` that distributes available weekly hours proportionally based on difficulty weights (1–5) and prints a balanced daily schedule.',
    tasks: [
      {
        id: 't-1',
        day: 'Monday',
        title: 'Watch CS50 Python Week 1–2 functions & conditionals recap',
        category: 'Coursework',
        durationMinutes: 45,
        completed: true,
      },
      {
        id: 't-2',
        day: 'Tuesday',
        title: 'Initialize GitHub account and push first README.md repository',
        category: 'Developer Tools',
        durationMinutes: 40,
        completed: false,
      },
      {
        id: 't-3',
        day: 'Wednesday',
        title: 'Solve 3 logic & loop exercises in Python',
        category: 'Problem Solving',
        durationMinutes: 50,
        completed: false,
      },
      {
        id: 't-4',
        day: 'Friday',
        title: 'Build JSON save/load feature in Study Balance Calculator project',
        category: 'Project',
        durationMinutes: 60,
        completed: false,
      },
      {
        id: 't-5',
        day: 'Saturday',
        title: 'Review Class 11 PCM + Computer Science syllabus overview',
        category: 'Academics',
        durationMinutes: 45,
        completed: false,
      },
    ],
    createdAt: now,
  };

  const chatHistory: ChatMessageRecord[] = [
    {
      id: `${userId}-chat-1`,
      userId,
      role: 'assistant',
      content:
        'Welcome back, Arjun. Since you have completed Class 10 and are aiming toward Software Engineering & AI, your top priority right now is confirming your Class 11 PCM + Computer Science subjects while building steady Python and GitHub habits. You have completed 2 of 12 roadmap milestones—would you like help planning your first GitHub project or comparing Class 11 stream combinations?',
      suggestedActions: [
        'How should I balance Class 11 PCM with coding?',
        'Review my Study Balance Calculator project plan',
        'Which beginner hackathon fits a Class 10 graduate?',
      ],
      createdAt: now,
    },
  ];

  return {
    profile,
    assessment,
    recommendationSet,
    roadmap,
    milestones,
    skills,
    courses,
    projects,
    bookmarks,
    weeklyPlan,
    chatHistory,
  };
}

function createInitialDatabase(): DatabaseSchema {
  const { salt, hash } = hashPassword('DemoPass123!');
  const now = new Date().toISOString();
  const demoUser: StoredUser = {
    id: DEMO_USER_ID,
    email: DEMO_USER_EMAIL,
    name: 'Arjun Sharma',
    isDemo: true,
    passwordHash: hash,
    salt,
    createdAt: now,
  };

  const seed = buildDemoSeedForUser(DEMO_USER_ID);

  return {
    users: [demoUser],
    studentProfiles: [seed.profile],
    assessments: [seed.assessment],
    careerRecommendations: [seed.recommendationSet],
    roadmaps: [seed.roadmap],
    milestones: seed.milestones,
    skills: seed.skills,
    courses: seed.courses,
    projects: seed.projects,
    opportunities: createInitialOpportunities(),
    bookmarks: seed.bookmarks,
    weeklyPlans: [seed.weeklyPlan],
    chatHistory: seed.chatHistory,
  };
}

let cachedDb: DatabaseSchema | null = null;

export function getDb(): DatabaseSchema {
  if (cachedDb) return cachedDb;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(DATA_FILE)) {
    try {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      cachedDb = JSON.parse(raw) as DatabaseSchema;
      return cachedDb;
    } catch {
      // If file is corrupted, rebuild clean initial DB
    }
  }
  cachedDb = createInitialDatabase();
  saveDb();
  return cachedDb;
}

export function saveDb(): void {
  if (!cachedDb) return;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${DATA_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(cachedDb, null, 2), 'utf8');
  fs.renameSync(tmpPath, DATA_FILE);
}

export function resetDemoUserData(userId: string): void {
  const db = getDb();
  db.studentProfiles = db.studentProfiles.filter((p) => p.userId !== userId);
  db.assessments = db.assessments.filter((a) => a.userId !== userId);
  db.careerRecommendations = db.careerRecommendations.filter((r) => r.userId !== userId);
  db.roadmaps = db.roadmaps.filter((r) => r.userId !== userId);
  db.milestones = db.milestones.filter((m) => m.userId !== userId);
  db.skills = db.skills.filter((s) => s.userId !== userId);
  db.courses = db.courses.filter((c) => c.userId !== userId);
  db.projects = db.projects.filter((p) => p.userId !== userId);
  db.bookmarks = db.bookmarks.filter((b) => b.userId !== userId);
  db.weeklyPlans = db.weeklyPlans.filter((w) => w.userId !== userId);
  db.chatHistory = db.chatHistory.filter((c) => c.userId !== userId);

  const seed = buildDemoSeedForUser(userId);
  db.studentProfiles.push(seed.profile);
  db.assessments.push(seed.assessment);
  db.careerRecommendations.push(seed.recommendationSet);
  db.roadmaps.push(seed.roadmap);
  db.milestones.push(...seed.milestones);
  db.skills.push(...seed.skills);
  db.courses.push(...seed.courses);
  db.projects.push(...seed.projects);
  db.bookmarks.push(...seed.bookmarks);
  db.weeklyPlans.push(seed.weeklyPlan);
  db.chatHistory.push(...seed.chatHistory);
  saveDb();
}

export function createNewId(prefix: string): string {
  return uid(prefix);
}
