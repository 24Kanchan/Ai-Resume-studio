import {
  ResumeData,
  ResumeFontId,
  TemplateId,
  ThemeColorId,
} from '../types/resume';

export const TEMPLATE_METADATA: Array<{
  id: TemplateId;
  name: string;
  subtitle: string;
  recommendedFor: string;
}> = [
  {
    id: 'modern-professional',
    name: 'Modern Professional',
    subtitle: 'Balanced sidebar layout with crisp visual hierarchy',
    recommendedFor: 'Software, Product & Digital Roles',
  },
  {
    id: 'minimal-clean',
    name: 'Minimal and Clean',
    subtitle: 'Editorial whitespace with refined hairline dividers',
    recommendedFor: 'Design, Research & Consulting',
  },
  {
    id: 'corporate-executive',
    name: 'Corporate Executive',
    subtitle: 'Authoritative header banner with structured credentials',
    recommendedFor: 'Finance, Leadership & Operations',
  },
  {
    id: 'creative-resume',
    name: 'Creative Resume',
    subtitle: 'Expressive accent framing with portfolio spotlight',
    recommendedFor: 'Creative Direction, UX & Media',
  },
  {
    id: 'ats-friendly',
    name: 'ATS-Friendly Resume',
    subtitle: 'Single-column linear structure built for parser clarity',
    recommendedFor: 'Enterprise Applications & High-Volume Portals',
  },
];

export const THEME_COLORS: Array<{
  id: ThemeColorId;
  label: string;
  primary: string;
  secondary: string;
  tint: string;
  border: string;
}> = [
  {
    id: 'indigo',
    label: 'Studio Indigo',
    primary: '#4F46E5',
    secondary: '#312E81',
    tint: '#EEF2FF',
    border: '#C7D2FE',
  },
  {
    id: 'cobalt',
    label: 'Cobalt Blue',
    primary: '#2563EB',
    secondary: '#1E3A8A',
    tint: '#EFF6FF',
    border: '#BFDBFE',
  },
  {
    id: 'violet',
    label: 'Royal Violet',
    primary: '#7C3AED',
    secondary: '#4C1D95',
    tint: '#F5F3FF',
    border: '#DDD6FE',
  },
  {
    id: 'slate',
    label: 'Executive Slate',
    primary: '#0F172A',
    secondary: '#334155',
    tint: '#F1F5F9',
    border: '#CBD5E1',
  },
  {
    id: 'emerald',
    label: 'Deep Emerald',
    primary: '#059669',
    secondary: '#064E3B',
    tint: '#ECFDF5',
    border: '#A7F3D0',
  },
  {
    id: 'burgundy',
    label: 'Classic Burgundy',
    primary: '#9F1239',
    secondary: '#4C0519',
    tint: '#FFF1F2',
    border: '#FECDD3',
  },
];

export const FONT_OPTIONS: Array<{
  id: ResumeFontId;
  label: string;
  cssFamily: string;
}> = [
  {
    id: 'plus-jakarta',
    label: 'Plus Jakarta Sans',
    cssFamily: '"Plus Jakarta Sans", sans-serif',
  },
  {
    id: 'dm-sans',
    label: 'DM Sans',
    cssFamily: '"DM Sans", sans-serif',
  },
  {
    id: 'lora',
    label: 'Lora Editorial',
    cssFamily: '"Lora", Georgia, serif',
  },
  {
    id: 'playfair',
    label: 'Playfair Display',
    cssFamily: '"Playfair Display", Georgia, serif',
  },
  {
    id: 'jetbrains',
    label: 'JetBrains Mono',
    cssFamily: '"JetBrains Mono", monospace',
  },
];

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function createEmptyResume(templateId: TemplateId = 'modern-professional'): ResumeData {
  const now = new Date().toISOString();
  return {
    id: generateId(),
    title: 'Untitled Resume',
    createdAt: now,
    updatedAt: now,
    personalInfo: {
      fullName: '',
      professionalTitle: '',
      email: '',
      phone: '',
      address: '',
      linkedin: '',
      github: '',
      portfolio: '',
      photoUrl: '',
    },
    summary: '',
    objective: '',
    workExperience: [
      {
        id: generateId(),
        company: '',
        jobTitle: '',
        duration: '',
        responsibilities: '',
        achievements: '',
      },
    ],
    education: [
      {
        id: generateId(),
        degree: '',
        institution: '',
        graduationYear: '',
        score: '',
      },
    ],
    technicalSkills: [],
    softSkills: [],
    projects: [],
    certifications: [],
    languages: [],
    achievements: [],
    design: {
      templateId,
      themeColor: 'indigo',
      fontFamily: 'plus-jakarta',
      showPhoto: true,
    },
  };
}

export function createSampleResume(templateId: TemplateId = 'modern-professional'): ResumeData {
  const now = new Date().toISOString();
  return {
    id: generateId(),
    title: 'Kanchan Bhende — Software Engineer',
    createdAt: now,
    updatedAt: now,
    personalInfo: {
      fullName: 'Kanchan Bhende',
      professionalTitle: 'Full-Stack Software Engineer',
      email: 'kanchan.bhende@example.com',
      phone: '+91 83080 44002',
      address: 'Raigad, Maharashtra, India',
      linkedin: 'linkedin.com/in/kanchan-bhende',
      github: 'github.com/kanchanbhende',
      portfolio: 'kanchanbhende.dev',
      photoUrl: '/src/assets/images/avatar_sample_candidate_1795931565376.jpg',
    },
    summary:
      'Computer Science graduate and full-stack software engineer skilled in React, TypeScript, Node.js, and cloud database architectures. Proven record of building scalable web applications and delivering award-winning automation systems.',
    objective:
      'Seeking a software engineering role where I can apply full-stack product development, algorithmic problem-solving, and AI integration skills to ship reliable user-facing applications.',
    workExperience: [
      {
        id: generateId(),
        company: 'Aurora Digital Systems',
        jobTitle: 'Junior Full-Stack Developer',
        duration: 'Jul 2024 – Present',
        responsibilities:
          'Developed and maintained responsive React and Express.js modules for internal workflow analytics. Collaborated with product designers to streamline form validation and state management.',
        achievements:
          'Reduced API response latency by 32% through query optimization and introduced automated unit testing across core endpoints.',
      },
      {
        id: generateId(),
        company: 'STEM Outreach Initiative',
        jobTitle: 'Technical Curriculum Instructor',
        duration: 'Jan 2023 – May 2024',
        responsibilities:
          'Developed and carried out a student-driven curriculum in three sections of Earth Science and introductory Python programming. Advised 20 students annually to track growth and address individual strengths.',
        achievements:
          'Invited to present modern project-based learning tactics at the annual regional education conference.',
      },
    ],
    education: [
      {
        id: generateId(),
        degree: 'Bachelor of Technology in Computer Science',
        institution: 'Aurora Institute of Technology',
        graduationYear: '2023',
        score: '9.2 / 10.0 CGPA',
      },
    ],
    technicalSkills: [
      'TypeScript',
      'React.js',
      'Node.js',
      'Express.js',
      'Python',
      'Tailwind CSS',
      'PostgreSQL',
      'REST APIs',
      'Git',
    ],
    softSkills: [
      'Cross-Functional Collaboration',
      'Technical Communication',
      'Analytical Problem Solving',
      'Mentorship',
    ],
    projects: [
      {
        id: generateId(),
        title: 'Smart Home Automation System',
        technologies: 'Python, MQTT, React, Node.js',
        description:
          'IoT-enabled home energy and appliance management platform with real-time device status monitoring and automated schedules.',
        contributions:
          'Architected the telemetry dashboard and rule engine; awarded Best Project Award among 65 graduating capstone teams.',
      },
    ],
    certifications: [
      {
        id: generateId(),
        name: 'Python Programming & Web Development Fundamentals',
        issuer: 'National Technical Certification Board',
        year: '2023',
        credentialId: 'NTCB-2023-8841',
      },
    ],
    languages: [
      { id: generateId(), language: 'English', proficiency: 'Fluent (Professional)' },
      { id: generateId(), language: 'Marathi', proficiency: 'Native' },
      { id: generateId(), language: 'Hindi', proficiency: 'Fluent' },
    ],
    achievements: [
      {
        id: generateId(),
        title: 'Best Capstone Project Award',
        issuer: 'Aurora Institute of Technology',
        year: '2023',
        description: 'Recognized for innovative engineering on the Smart Home Automation System.',
      },
    ],
    design: {
      templateId,
      themeColor: 'indigo',
      fontFamily: 'plus-jakarta',
      showPhoto: true,
    },
  };
}

export interface CompletionBreakdown {
  percentage: number;
  completedSections: number;
  totalSections: number;
  missingLabels: string[];
}

export function calculateResumeCompletion(resume: ResumeData): CompletionBreakdown {
  const checks: Array<{ label: string; done: boolean }> = [
    {
      label: 'Personal Information',
      done: Boolean(
        resume.personalInfo.fullName.trim() &&
          resume.personalInfo.email.trim() &&
          resume.personalInfo.professionalTitle.trim()
      ),
    },
    { label: 'Professional Summary', done: resume.summary.trim().length >= 20 },
    { label: 'Career Objective', done: resume.objective.trim().length >= 15 },
    {
      label: 'Work Experience',
      done: resume.workExperience.some(
        (w) => w.company.trim() !== '' && w.jobTitle.trim() !== ''
      ),
    },
    {
      label: 'Education',
      done: resume.education.some(
        (e) => e.degree.trim() !== '' && e.institution.trim() !== ''
      ),
    },
    { label: 'Technical Skills', done: resume.technicalSkills.length >= 3 },
    { label: 'Soft Skills', done: resume.softSkills.length >= 2 },
    {
      label: 'Projects',
      done: resume.projects.some((p) => p.title.trim() !== ''),
    },
    {
      label: 'Certifications',
      done: resume.certifications.some((c) => c.name.trim() !== ''),
    },
    {
      label: 'Languages',
      done: resume.languages.some((l) => l.language.trim() !== ''),
    },
    {
      label: 'Achievements & Awards',
      done: resume.achievements.some((a) => a.title.trim() !== ''),
    },
  ];

  const completedSections = checks.filter((c) => c.done).length;
  const totalSections = checks.length;
  const percentage = Math.round((completedSections / totalSections) * 100);
  const missingLabels = checks.filter((c) => !c.done).map((c) => c.label);

  return { percentage, completedSections, totalSections, missingLabels };
}

export function formatRelativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Recently';
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function isValidEmail(email: string): boolean {
  if (!email.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function sanitizeExternalUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^javascript:/i.test(trimmed) || /^data:/i.test(trimmed)) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}
