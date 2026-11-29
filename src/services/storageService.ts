import { ResumeData, TemplateId } from '../types/resume';
import { createEmptyResume, createSampleResume, generateId } from '../utils/resumeHelpers';

const STORAGE_KEY = 'ai_resume_studio_resumes_v1';
const INITIALIZED_KEY = 'ai_resume_studio_initialized_v1';
const ACTIVE_ID_KEY = 'ai_resume_studio_active_id_v1';

export function loadSavedResumes(): ResumeData[] {
  try {
    const initialized = localStorage.getItem(INITIALIZED_KEY);
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!initialized) {
      const starter = createSampleResume('modern-professional');
      localStorage.setItem(STORAGE_KEY, JSON.stringify([starter]));
      localStorage.setItem(INITIALIZED_KEY, 'true');
      localStorage.setItem(ACTIVE_ID_KEY, starter.id);
      return [starter];
    }

    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistResumes(resumes: ResumeData[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(resumes));
    localStorage.setItem(INITIALIZED_KEY, 'true');
  } catch (err) {
    console.error('Failed to persist resumes to LocalStorage:', err);
  }
}

export function getActiveResumeId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_ID_KEY);
  } catch {
    return null;
  }
}

export function setActiveResumeId(id: string | null): void {
  try {
    if (id) {
      localStorage.setItem(ACTIVE_ID_KEY, id);
    } else {
      localStorage.removeItem(ACTIVE_ID_KEY);
    }
  } catch {
    // ignore storage quota errors
  }
}

export function upsertResume(resume: ResumeData): ResumeData[] {
  const existing = loadSavedResumes();
  const updated: ResumeData = {
    ...resume,
    updatedAt: new Date().toISOString(),
  };
  const idx = existing.findIndex((r) => r.id === updated.id);
  const next = idx >= 0 ? existing.map((r, i) => (i === idx ? updated : r)) : [updated, ...existing];
  persistResumes(next);
  setActiveResumeId(updated.id);
  return next;
}

export function duplicateSavedResume(id: string): { resumes: ResumeData[]; copy: ResumeData | null } {
  const existing = loadSavedResumes();
  const source = existing.find((r) => r.id === id);
  if (!source) return { resumes: existing, copy: null };

  const now = new Date().toISOString();
  const copy: ResumeData = {
    ...JSON.parse(JSON.stringify(source)),
    id: generateId(),
    title: `${source.title || source.personalInfo.fullName || 'Resume'} (Copy)`,
    createdAt: now,
    updatedAt: now,
  };
  const next = [copy, ...existing];
  persistResumes(next);
  return { resumes: next, copy };
}

export function deleteSavedResume(id: string): ResumeData[] {
  const existing = loadSavedResumes();
  const next = existing.filter((r) => r.id !== id);
  persistResumes(next);
  if (getActiveResumeId() === id) {
    setActiveResumeId(next[0]?.id ?? null);
  }
  return next;
}

export function createNewResumeRecord(
  mode: 'blank' | 'sample',
  templateId: TemplateId = 'modern-professional'
): { resumes: ResumeData[]; created: ResumeData } {
  const created =
    mode === 'sample' ? createSampleResume(templateId) : createEmptyResume(templateId);
  const existing = loadSavedResumes();
  const next = [created, ...existing];
  persistResumes(next);
  setActiveResumeId(created.id);
  return { resumes: next, created };
}
