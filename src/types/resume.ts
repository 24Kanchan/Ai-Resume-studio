export type TemplateId =
  | 'modern-professional'
  | 'minimal-clean'
  | 'corporate-executive'
  | 'creative-resume'
  | 'ats-friendly';

export type ResumeFontId =
  | 'plus-jakarta'
  | 'dm-sans'
  | 'lora'
  | 'playfair'
  | 'jetbrains';

export type ThemeColorId =
  | 'indigo'
  | 'cobalt'
  | 'violet'
  | 'slate'
  | 'emerald'
  | 'burgundy';

export interface PersonalInfo {
  fullName: string;
  professionalTitle: string;
  email: string;
  phone: string;
  address: string;
  linkedin: string;
  github: string;
  portfolio: string;
  photoUrl: string;
}

export interface WorkExperienceItem {
  id: string;
  company: string;
  jobTitle: string;
  duration: string;
  responsibilities: string;
  achievements: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  graduationYear: string;
  score: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  technologies: string;
  description: string;
  contributions: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  year: string;
  credentialId: string;
}

export interface LanguageItem {
  id: string;
  language: string;
  proficiency: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  description: string;
}

export interface ResumeDesignConfig {
  templateId: TemplateId;
  themeColor: ThemeColorId;
  fontFamily: ResumeFontId;
  showPhoto: boolean;
}

export interface ResumeData {
  id: string;
  title: string;
  updatedAt: string;
  createdAt: string;
  personalInfo: PersonalInfo;
  summary: string;
  objective: string;
  workExperience: WorkExperienceItem[];
  education: EducationItem[];
  technicalSkills: string[];
  softSkills: string[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  languages: LanguageItem[];
  achievements: AchievementItem[];
  design: ResumeDesignConfig;
}

export interface ResumeAnalysisResult {
  overallImpression: string;
  missingInformation: string[];
  grammarAndFormattingIssues: string[];
  actionableImprovements: string[];
  strongPoints: string[];
}

export interface AtsCheckResult {
  score: number;
  summary: string;
  matchedKeywords: string[];
  missingKeywords: string[];
  suggestions: string[];
  disclaimer: string;
}

export interface JobMatchResult {
  fitSummary: string;
  matchingSkills: string[];
  missingSkills: string[];
  recommendations: string[];
}

export interface SkillRecommendationResult {
  technicalSkills: string[];
  softSkills: string[];
}

export type AppView = 'landing' | 'dashboard' | 'builder';
