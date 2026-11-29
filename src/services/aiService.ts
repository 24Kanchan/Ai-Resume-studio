import { apiGet, apiPost } from '../api/client';
import type {
  AtsCheckResult,
  JobMatchResult,
  ResumeAnalysisResult,
  ResumeData,
  SkillRecommendationResult,
} from '../types/resume';

export async function checkAiStatus(): Promise<{ configured: boolean; model: string }> {
  return apiGet('/api/ai/status');
}

export async function generateSummary(params: {
  resume: ResumeData;
  experienceLevel: 'fresher' | 'experienced';
  targetRole?: string;
  tone?: string;
}): Promise<string> {
  const data = await apiPost<{ summary: string }>('/api/ai/summary', params);
  return data.summary;
}

export async function generateObjective(params: {
  resume: ResumeData;
  targetRole?: string;
}): Promise<string> {
  const data = await apiPost<{ objective: string }>('/api/ai/objective', params);
  return data.objective;
}

export async function improveBullets(params: {
  roleTitle: string;
  company: string;
  responsibilities: string;
  achievements: string;
}): Promise<{ responsibilityBullets: string[]; achievementBullets: string[] }> {
  return apiPost('/api/ai/improve-bullets', params);
}

export async function recommendSkills(params: {
  jobRole: string;
  existingTechnicalSkills: string[];
  existingSoftSkills: string[];
}): Promise<SkillRecommendationResult> {
  return apiPost('/api/ai/recommend-skills', params);
}

export async function analyzeResume(resume: ResumeData): Promise<ResumeAnalysisResult> {
  return apiPost('/api/ai/analyze-resume', { resume });
}

export async function checkAtsCompatibility(
  resume: ResumeData,
  jobDescription: string
): Promise<AtsCheckResult> {
  return apiPost('/api/ai/ats-check', { resume, jobDescription });
}

export async function matchJobDescription(
  resume: ResumeData,
  jobDescription: string
): Promise<JobMatchResult> {
  return apiPost('/api/ai/job-match', { resume, jobDescription });
}

export async function generateCoverLetter(params: {
  resume: ResumeData;
  jobDescription: string;
  companyName?: string;
  hiringManager?: string;
  tone?: string;
}): Promise<string> {
  const data = await apiPost<{ coverLetter: string }>('/api/ai/cover-letter', params);
  return data.coverLetter;
}
