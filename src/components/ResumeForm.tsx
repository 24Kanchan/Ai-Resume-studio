import React, { useState } from 'react';
import {
  Award,
  Briefcase,
  Check,
  Copy,
  FolderGit2,
  GraduationCap,
  Languages as LanguagesIcon,
  Loader2,
  Plus,
  Sparkles,
  Target,
  Trash2,
  Upload,
  User,
  Wrench,
  FileText,
  BadgeCheck,
} from 'lucide-react';
import {
  AchievementItem,
  CertificationItem,
  EducationItem,
  LanguageItem,
  ProjectItem,
  ResumeData,
  WorkExperienceItem,
} from '../types/resume';
import { generateId, isValidEmail } from '../utils/resumeHelpers';
import {
  generateObjective,
  generateSummary,
  improveBullets,
  recommendSkills,
} from '../services/aiService';

export type BuilderSectionKey =
  | 'personal'
  | 'summary'
  | 'objective'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'languages'
  | 'achievements';

interface ResumeFormProps {
  resume: ResumeData;
  onChange: (updated: ResumeData) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
  activeSection: BuilderSectionKey;
  onSectionChange: (section: BuilderSectionKey) => void;
}

const SECTION_TABS: Array<{
  key: BuilderSectionKey;
  label: string;
  icon: React.ElementType;
}> = [
  { key: 'personal', label: 'Personal', icon: User },
  { key: 'summary', label: 'Summary', icon: FileText },
  { key: 'objective', label: 'Objective', icon: Target },
  { key: 'experience', label: 'Experience', icon: Briefcase },
  { key: 'education', label: 'Education', icon: GraduationCap },
  { key: 'skills', label: 'Skills', icon: Wrench },
  { key: 'projects', label: 'Projects', icon: FolderGit2 },
  { key: 'certifications', label: 'Certifications', icon: BadgeCheck },
  { key: 'languages', label: 'Languages', icon: LanguagesIcon },
  { key: 'achievements', label: 'Awards', icon: Award },
];

export const ResumeForm: React.FC<ResumeFormProps> = ({
  resume,
  onChange,
  onNotify,
  activeSection,
  onSectionChange,
}) => {
  const [summaryLevel, setSummaryLevel] = useState<'fresher' | 'experienced'>('experienced');
  const [targetRoleInput, setTargetRoleInput] = useState('');
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [loadingObjective, setLoadingObjective] = useState(false);
  const [improvingExpId, setImprovingExpId] = useState<string | null>(null);
  const [loadingSkills, setLoadingSkills] = useState(false);
  const [recommendedTech, setRecommendedTech] = useState<string[]>([]);
  const [recommendedSoft, setRecommendedSoft] = useState<string[]>([]);
  const [newTechSkill, setNewTechSkill] = useState('');
  const [newSoftSkill, setNewSoftSkill] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const updatePersonal = (field: keyof ResumeData['personalInfo'], value: string) => {
    onChange({
      ...resume,
      personalInfo: {
        ...resume.personalInfo,
        [field]: value,
      },
    });
  };

  const handleCopy = async (key: string, text: string) => {
    if (!text.trim()) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(key);
      onNotify('success', 'Copied to clipboard');
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      onNotify('error', 'Could not access clipboard');
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('error', 'Invalid file type', 'Please select a PNG, JPG, or WebP image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 360;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        updatePersonal('photoUrl', dataUrl);
        onNotify('success', 'Profile photo updated');
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateSummary = async () => {
    setLoadingSummary(true);
    try {
      const summary = await generateSummary({
        resume,
        experienceLevel: summaryLevel,
        targetRole: targetRoleInput || resume.personalInfo.professionalTitle,
      });
      onChange({ ...resume, summary });
      onNotify('success', 'Professional summary generated');
    } catch (err) {
      onNotify(
        'error',
        'Summary generation failed',
        err instanceof Error ? err.message : 'Unable to reach Gemini AI.'
      );
    } finally {
      setLoadingSummary(false);
    }
  };

  const handleGenerateObjective = async () => {
    setLoadingObjective(true);
    try {
      const objective = await generateObjective({
        resume,
        targetRole: targetRoleInput || resume.personalInfo.professionalTitle,
      });
      onChange({ ...resume, objective });
      onNotify('success', 'Career objective generated');
    } catch (err) {
      onNotify(
        'error',
        'Objective generation failed',
        err instanceof Error ? err.message : 'Unable to reach Gemini AI.'
      );
    } finally {
      setLoadingObjective(false);
    }
  };

  const handleImproveExperience = async (item: WorkExperienceItem) => {
    setImprovingExpId(item.id);
    try {
      const result = await improveBullets({
        roleTitle: item.jobTitle,
        company: item.company,
        responsibilities: item.responsibilities,
        achievements: item.achievements,
      });
      const nextResp =
        result.responsibilityBullets.length > 0
          ? result.responsibilityBullets.join('\n')
          : item.responsibilities;
      const nextAch =
        result.achievementBullets.length > 0
          ? result.achievementBullets.join('\n')
          : item.achievements;

      onChange({
        ...resume,
        workExperience: resume.workExperience.map((w) =>
          w.id === item.id
            ? { ...w, responsibilities: nextResp, achievements: nextAch }
            : w
        ),
      });
      onNotify('success', 'Experience bullets enhanced with Gemini AI');
    } catch (err) {
      onNotify(
        'error',
        'Bullet improvement failed',
        err instanceof Error ? err.message : 'Unable to reach Gemini AI.'
      );
    } finally {
      setImprovingExpId(null);
    }
  };

  const handleRecommendSkills = async () => {
    const role = targetRoleInput || resume.personalInfo.professionalTitle;
    if (!role.trim()) {
      onNotify(
        'info',
        'Enter a target role first',
        'Add a Professional Title or Target Role to get tailored skill suggestions.'
      );
      return;
    }
    setLoadingSkills(true);
    try {
      const res = await recommendSkills({
        jobRole: role,
        existingTechnicalSkills: resume.technicalSkills,
        existingSoftSkills: resume.softSkills,
      });
      setRecommendedTech(res.technicalSkills);
      setRecommendedSoft(res.softSkills);
      onNotify('success', 'Skill recommendations ready', 'Click any skill below to add it.');
    } catch (err) {
      onNotify(
        'error',
        'Skill recommendation failed',
        err instanceof Error ? err.message : 'Unable to reach Gemini AI.'
      );
    } finally {
      setLoadingSkills(false);
    }
  };

  const addTechSkill = (skill: string) => {
    const cleaned = skill.trim();
    if (!cleaned) return;
    if (resume.technicalSkills.some((s) => s.toLowerCase() === cleaned.toLowerCase())) return;
    onChange({ ...resume, technicalSkills: [...resume.technicalSkills, cleaned] });
    setRecommendedTech((prev) => prev.filter((s) => s !== skill));
  };

  const addSoftSkill = (skill: string) => {
    const cleaned = skill.trim();
    if (!cleaned) return;
    if (resume.softSkills.some((s) => s.toLowerCase() === cleaned.toLowerCase())) return;
    onChange({ ...resume, softSkills: [...resume.softSkills, cleaned] });
    setRecommendedSoft((prev) => prev.filter((s) => s !== skill));
  };

  const emailInvalid =
    resume.personalInfo.email.trim() !== '' && !isValidEmail(resume.personalInfo.email);

  return (
    <div className="space-y-5">
      {/* Section Navigator */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-4">
        {SECTION_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSection === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onSectionChange(tab.key)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Resume Document Title */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
        <label className="block text-xs font-medium text-slate-600 mb-1">
          Resume File Title (for your Dashboard & PDF export)
        </label>
        <input
          type="text"
          value={resume.title}
          onChange={(e) => onChange({ ...resume, title: e.target.value })}
          placeholder="e.g., Senior Frontend Engineer — 2026"
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      {/* SECTION 1: PERSONAL INFORMATION */}
      {activeSection === 'personal' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">1. Personal Information</h3>
          </div>

          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 p-4">
            <div className="h-16 w-16 overflow-hidden rounded-full border border-slate-200 bg-slate-100 flex items-center justify-center shrink-0">
              {resume.personalInfo.photoUrl ? (
                <img
                  src={resume.personalInfo.photoUrl}
                  alt="Profile preview"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-7 w-7 text-slate-400" />
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                <Upload className="h-3.5 w-3.5" />
                <span>Upload Profile Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
              {resume.personalInfo.photoUrl && (
                <button
                  type="button"
                  onClick={() => updatePersonal('photoUrl', '')}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-red-50 hover:text-red-700"
                >
                  Remove Photo
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Full Name <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={resume.personalInfo.fullName}
                onChange={(e) => updatePersonal('fullName', e.target.value)}
                placeholder="e.g., Kanchan Bhende"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Professional Title <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={resume.personalInfo.professionalTitle}
                onChange={(e) => updatePersonal('professionalTitle', e.target.value)}
                placeholder="e.g., Full-Stack Software Engineer"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={resume.personalInfo.email}
                onChange={(e) => updatePersonal('email', e.target.value)}
                placeholder="you@example.com"
                className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                  emailInvalid
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                    : 'border-slate-200 focus:border-indigo-600 focus:ring-indigo-100'
                }`}
              />
              {emailInvalid && (
                <p className="mt-1 text-xs text-red-600">Please enter a valid email address.</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={resume.personalInfo.phone}
                onChange={(e) => updatePersonal('phone', e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Address / City
              </label>
              <input
                type="text"
                value={resume.personalInfo.address}
                onChange={(e) => updatePersonal('address', e.target.value)}
                placeholder="City, State, Country"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                LinkedIn Profile
              </label>
              <input
                type="text"
                value={resume.personalInfo.linkedin}
                onChange={(e) => updatePersonal('linkedin', e.target.value)}
                placeholder="linkedin.com/in/username"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                GitHub Profile
              </label>
              <input
                type="text"
                value={resume.personalInfo.github}
                onChange={(e) => updatePersonal('github', e.target.value)}
                placeholder="github.com/username"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Portfolio Website
              </label>
              <input
                type="text"
                value={resume.personalInfo.portfolio}
                onChange={(e) => updatePersonal('portfolio', e.target.value)}
                placeholder="https://yourportfolio.dev"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: PROFESSIONAL SUMMARY */}
      {activeSection === 'summary' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900">
              2. Professional Summary
            </h3>
            {resume.summary && (
              <button
                type="button"
                onClick={() => handleCopy('summary', resume.summary)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                {copiedField === 'summary' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>Copy Summary</span>
              </button>
            )}
          </div>

          <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-semibold text-indigo-950">
                AI Professional Summary Generator
              </p>
              <div className="inline-flex rounded-lg bg-white p-1 border border-indigo-100">
                <button
                  type="button"
                  onClick={() => setSummaryLevel('fresher')}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    summaryLevel === 'fresher'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Fresher
                </button>
                <button
                  type="button"
                  onClick={() => setSummaryLevel('experienced')}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    summaryLevel === 'experienced'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Experienced
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={targetRoleInput}
                onChange={(e) => setTargetRoleInput(e.target.value)}
                placeholder={
                  resume.personalInfo.professionalTitle
                    ? `Target role (default: ${resume.personalInfo.professionalTitle})`
                    : 'Target role (e.g., Backend Engineer)'
                }
                className="flex-1 rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
              />
              <button
                type="button"
                disabled={loadingSummary}
                onClick={handleGenerateSummary}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {loadingSummary ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                <span>{resume.summary ? 'Regenerate with AI' : 'Generate Summary'}</span>
              </button>
            </div>
          </div>

          <textarea
            rows={6}
            value={resume.summary}
            onChange={(e) => onChange({ ...resume, summary: e.target.value })}
            placeholder="Write a concise 3–4 sentence summary highlighting your core strengths, experience, and impact..."
            className="w-full rounded-xl border border-slate-200 p-3.5 text-sm leading-relaxed text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>
      )}

      {/* SECTION 3: CAREER OBJECTIVE */}
      {activeSection === 'objective' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900">3. Career Objective</h3>
            {resume.objective && (
              <button
                type="button"
                onClick={() => handleCopy('objective', resume.objective)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                {copiedField === 'objective' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>Copy Objective</span>
              </button>
            )}
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold text-blue-950">
                AI Career Objective Generator
              </p>
              <p className="text-xs text-blue-800 mt-0.5">
                Tailors an objective using your education, skills, and target job role.
              </p>
            </div>
            <button
              type="button"
              disabled={loadingObjective}
              onClick={handleGenerateObjective}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {loadingObjective ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>{resume.objective ? 'Regenerate Objective' : 'Generate Objective'}</span>
            </button>
          </div>

          <textarea
            rows={5}
            value={resume.objective}
            onChange={(e) => onChange({ ...resume, objective: e.target.value })}
            placeholder="Describe your immediate career goals and the value you aim to contribute..."
            className="w-full rounded-xl border border-slate-200 p-3.5 text-sm leading-relaxed text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>
      )}

      {/* SECTION 4: WORK EXPERIENCE */}
      {activeSection === 'experience' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">4. Work Experience</h3>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...resume,
                  workExperience: [
                    ...resume.workExperience,
                    {
                      id: generateId(),
                      company: '',
                      jobTitle: '',
                      duration: '',
                      responsibilities: '',
                      achievements: '',
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Experience</span>
            </button>
          </div>

          {resume.workExperience.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              No work experience entries yet. Click "Add Experience" to add a role or internship.
            </div>
          )}

          <div className="space-y-4">
            {resume.workExperience.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 tabular-nums">
                    Role #{idx + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={improvingExpId === item.id}
                      onClick={() => handleImproveExperience(item)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-60 whitespace-nowrap shrink-0"
                    >
                      {improvingExpId === item.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      <span>Improve Bullets with AI</span>
                    </button>
                    <button
                      type="button"
                      aria-label="Delete experience entry"
                      onClick={() =>
                        onChange({
                          ...resume,
                          workExperience: resume.workExperience.filter(
                            (w) => w.id !== item.id
                          ),
                        })
                      }
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Company Name
                    </label>
                    <input
                      type="text"
                      value={item.company}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          workExperience: resume.workExperience.map((w) =>
                            w.id === item.id ? { ...w, company: e.target.value } : w
                          ),
                        })
                      }
                      placeholder="e.g., Aurora Digital Systems"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Job Title
                    </label>
                    <input
                      type="text"
                      value={item.jobTitle}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          workExperience: resume.workExperience.map((w) =>
                            w.id === item.id ? { ...w, jobTitle: e.target.value } : w
                          ),
                        })
                      }
                      placeholder="e.g., Software Engineer"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Employment Duration
                    </label>
                    <input
                      type="text"
                      value={item.duration}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          workExperience: resume.workExperience.map((w) =>
                            w.id === item.id ? { ...w, duration: e.target.value } : w
                          ),
                        })
                      }
                      placeholder="e.g., Jun 2023 – Present"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Job Responsibilities (one bullet per line)
                    </label>
                    <textarea
                      rows={3}
                      value={item.responsibilities}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          workExperience: resume.workExperience.map((w) =>
                            w.id === item.id
                              ? { ...w, responsibilities: e.target.value }
                              : w
                          ),
                        })
                      }
                      placeholder="Describe your daily scope, systems owned, and collaboration..."
                      className="w-full rounded-lg border border-slate-200 p-2.5 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Achievements (one per line)
                    </label>
                    <textarea
                      rows={2}
                      value={item.achievements}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          workExperience: resume.workExperience.map((w) =>
                            w.id === item.id
                              ? { ...w, achievements: e.target.value }
                              : w
                          ),
                        })
                      }
                      placeholder="Include measurable results you achieved (e.g., Reduced latency by 30%)..."
                      className="w-full rounded-lg border border-slate-200 p-2.5 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 5: EDUCATION */}
      {activeSection === 'education' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">5. Education</h3>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...resume,
                  education: [
                    ...resume.education,
                    {
                      id: generateId(),
                      degree: '',
                      institution: '',
                      graduationYear: '',
                      score: '',
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Education</span>
            </button>
          </div>

          <div className="space-y-3">
            {resume.education.map((edu: EducationItem, idx) => (
              <div
                key={edu.id}
                className="rounded-xl border border-slate-200 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 tabular-nums">
                    Qualification #{idx + 1}
                  </span>
                  <button
                    type="button"
                    aria-label="Delete education entry"
                    onClick={() =>
                      onChange({
                        ...resume,
                        education: resume.education.filter((e) => e.id !== edu.id),
                      })
                    }
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Degree / Program
                    </label>
                    <input
                      type="text"
                      value={edu.degree}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          education: resume.education.map((item) =>
                            item.id === edu.id ? { ...item, degree: e.target.value } : item
                          ),
                        })
                      }
                      placeholder="e.g., B.Tech in Computer Science"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Institution
                    </label>
                    <input
                      type="text"
                      value={edu.institution}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          education: resume.education.map((item) =>
                            item.id === edu.id
                              ? { ...item, institution: e.target.value }
                              : item
                          ),
                        })
                      }
                      placeholder="e.g., Aurora Institute of Technology"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Graduation Year
                    </label>
                    <input
                      type="text"
                      value={edu.graduationYear}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          education: resume.education.map((item) =>
                            item.id === edu.id
                              ? { ...item, graduationYear: e.target.value }
                              : item
                          ),
                        })
                      }
                      placeholder="e.g., 2025"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      CGPA or Percentage
                    </label>
                    <input
                      type="text"
                      value={edu.score}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          education: resume.education.map((item) =>
                            item.id === edu.id ? { ...item, score: e.target.value } : item
                          ),
                        })
                      }
                      placeholder="e.g., 9.2 / 10.0 CGPA or 88%"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 6 & 7: TECHNICAL SKILLS & SOFT SKILLS */}
      {activeSection === 'skills' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-semibold text-indigo-950">
                  AI Skills Recommendation
                </h4>
                <p className="text-xs text-indigo-800 mt-0.5">
                  Get tailored technical and soft skills for your target role.
                </p>
              </div>
              <button
                type="button"
                disabled={loadingSkills}
                onClick={handleRecommendSkills}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {loadingSkills ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                <span>Recommend Skills</span>
              </button>
            </div>

            <input
              type="text"
              value={targetRoleInput}
              onChange={(e) => setTargetRoleInput(e.target.value)}
              placeholder={
                resume.personalInfo.professionalTitle
                  ? `Target role (default: ${resume.personalInfo.professionalTitle})`
                  : 'Enter target job role (e.g., Data Analyst, Product Designer)'
              }
              className="w-full rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
            />

            {(recommendedTech.length > 0 || recommendedSoft.length > 0) && (
              <div className="space-y-2.5 pt-1">
                {recommendedTech.length > 0 && (
                  <div>
                    <p className="text-[11px] font-semibold text-slate-600 mb-1.5">
                      Suggested Technical Skills (click to add):
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {recommendedTech.map((skill) => (
                        <button
                          key={skill}
                          type="button"
                          onClick={() => addTechSkill(skill)}
                          className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-600 hover:text-white transition-colors"
                        >
                          <Plus className="h-3 w-3" />
                          <span>{skill}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {recommendedSoft.length > 0 && (
                  <div>
                    <p className="text-[11px] font-semibold text-slate-600 mb-1.5">
                      Suggested Soft Skills (click to add):
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {recommendedSoft.map((skill) => (
                        <button
                          key={skill}
                          type="button"
                          onClick={() => addSoftSkill(skill)}
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-600 hover:text-white transition-colors"
                        >
                          <Plus className="h-3 w-3" />
                          <span>{skill}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 6. Technical Skills */}
          <div className="space-y-3">
            <h3 className="text-base font-semibold text-slate-900">6. Technical Skills</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={newTechSkill}
                onChange={(e) => setNewTechSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTechSkill(newTechSkill);
                    setNewTechSkill('');
                  }
                }}
                placeholder="Add a technical skill (e.g., TypeScript, SQL, Figma)"
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  addTechSkill(newTechSkill);
                  setNewTechSkill('');
                }}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                Add Skill
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {resume.technicalSkills.map((skill, idx) => (
                <div
                  key={`${skill}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${skill}`}
                    onClick={() =>
                      onChange({
                        ...resume,
                        technicalSkills: resume.technicalSkills.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 7. Soft Skills */}
          <div className="space-y-3 border-t border-slate-200 pt-5">
            <h3 className="text-base font-semibold text-slate-900">7. Soft Skills</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSoftSkill}
                onChange={(e) => setNewSoftSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSoftSkill(newSoftSkill);
                    setNewSoftSkill('');
                  }
                }}
                placeholder="Add a soft skill (e.g., Leadership, Agile Collaboration)"
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  addSoftSkill(newSoftSkill);
                  setNewSoftSkill('');
                }}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                Add Skill
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {resume.softSkills.map((skill, idx) => (
                <div
                  key={`${skill}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${skill}`}
                    onClick={() =>
                      onChange({
                        ...resume,
                        softSkills: resume.softSkills.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 8: PROJECTS */}
      {activeSection === 'projects' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">8. Projects</h3>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...resume,
                  projects: [
                    ...resume.projects,
                    {
                      id: generateId(),
                      title: '',
                      technologies: '',
                      description: '',
                      contributions: '',
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Project</span>
            </button>
          </div>

          {resume.projects.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              No projects added yet. Showcase personal, academic, or open-source work here.
            </div>
          )}

          <div className="space-y-4">
            {resume.projects.map((proj: ProjectItem, idx) => (
              <div
                key={proj.id}
                className="rounded-xl border border-slate-200 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 tabular-nums">
                    Project #{idx + 1}
                  </span>
                  <button
                    type="button"
                    aria-label="Delete project"
                    onClick={() =>
                      onChange({
                        ...resume,
                        projects: resume.projects.filter((p) => p.id !== proj.id),
                      })
                    }
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Project Title
                    </label>
                    <input
                      type="text"
                      value={proj.title}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          projects: resume.projects.map((item) =>
                            item.id === proj.id ? { ...item, title: e.target.value } : item
                          ),
                        })
                      }
                      placeholder="e.g., Smart Home Automation System"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Technologies Used
                    </label>
                    <input
                      type="text"
                      value={proj.technologies}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          projects: resume.projects.map((item) =>
                            item.id === proj.id
                              ? { ...item, technologies: e.target.value }
                              : item
                          ),
                        })
                      }
                      placeholder="e.g., React, Node.js, PostgreSQL"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={proj.description}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          projects: resume.projects.map((item) =>
                            item.id === proj.id
                              ? { ...item, description: e.target.value }
                              : item
                          ),
                        })
                      }
                      placeholder="Brief overview of what the project solves..."
                      className="w-full rounded-lg border border-slate-200 p-2.5 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Key Contributions
                    </label>
                    <textarea
                      rows={2}
                      value={proj.contributions}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          projects: resume.projects.map((item) =>
                            item.id === proj.id
                              ? { ...item, contributions: e.target.value }
                              : item
                          ),
                        })
                      }
                      placeholder="Your technical ownership and measurable outcomes..."
                      className="w-full rounded-lg border border-slate-200 p-2.5 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 9: CERTIFICATIONS */}
      {activeSection === 'certifications' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">9. Certifications</h3>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...resume,
                  certifications: [
                    ...resume.certifications,
                    {
                      id: generateId(),
                      name: '',
                      issuer: '',
                      year: '',
                      credentialId: '',
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Certification</span>
            </button>
          </div>

          {resume.certifications.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              No certifications added yet.
            </div>
          )}

          <div className="space-y-3">
            {resume.certifications.map((cert: CertificationItem, idx) => (
              <div
                key={cert.id}
                className="rounded-xl border border-slate-200 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 tabular-nums">
                    Certification #{idx + 1}
                  </span>
                  <button
                    type="button"
                    aria-label="Delete certification"
                    onClick={() =>
                      onChange({
                        ...resume,
                        certifications: resume.certifications.filter(
                          (c) => c.id !== cert.id
                        ),
                      })
                    }
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Certification Name
                    </label>
                    <input
                      type="text"
                      value={cert.name}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          certifications: resume.certifications.map((c) =>
                            c.id === cert.id ? { ...c, name: e.target.value } : c
                          ),
                        })
                      }
                      placeholder="e.g., AWS Certified Developer"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Issuing Organization
                    </label>
                    <input
                      type="text"
                      value={cert.issuer}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          certifications: resume.certifications.map((c) =>
                            c.id === cert.id ? { ...c, issuer: e.target.value } : c
                          ),
                        })
                      }
                      placeholder="e.g., Amazon Web Services"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Year
                    </label>
                    <input
                      type="text"
                      value={cert.year}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          certifications: resume.certifications.map((c) =>
                            c.id === cert.id ? { ...c, year: e.target.value } : c
                          ),
                        })
                      }
                      placeholder="e.g., 2025"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Credential ID (Optional)
                    </label>
                    <input
                      type="text"
                      value={cert.credentialId}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          certifications: resume.certifications.map((c) =>
                            c.id === cert.id
                              ? { ...c, credentialId: e.target.value }
                              : c
                          ),
                        })
                      }
                      placeholder="e.g., CERT-12345"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 10: LANGUAGES */}
      {activeSection === 'languages' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">10. Languages</h3>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...resume,
                  languages: [
                    ...resume.languages,
                    { id: generateId(), language: '', proficiency: 'Fluent' },
                  ],
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Language</span>
            </button>
          </div>

          {resume.languages.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              No languages listed yet.
            </div>
          )}

          <div className="space-y-3">
            {resume.languages.map((lang: LanguageItem) => (
              <div
                key={lang.id}
                className="flex flex-col gap-3 rounded-xl border border-slate-200 p-3.5 sm:flex-row sm:items-center"
              >
                <input
                  type="text"
                  value={lang.language}
                  onChange={(e) =>
                    onChange({
                      ...resume,
                      languages: resume.languages.map((l) =>
                        l.id === lang.id ? { ...l, language: e.target.value } : l
                      ),
                    })
                  }
                  placeholder="Language (e.g., English)"
                  className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                />
                <select
                  value={lang.proficiency}
                  onChange={(e) =>
                    onChange({
                      ...resume,
                      languages: resume.languages.map((l) =>
                        l.id === lang.id ? { ...l, proficiency: e.target.value } : l
                      ),
                    })
                  }
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-600 focus:outline-none"
                >
                  <option value="Native">Native</option>
                  <option value="Fluent (Professional)">Fluent (Professional)</option>
                  <option value="Conversational">Conversational</option>
                  <option value="Basic">Basic</option>
                </select>
                <button
                  type="button"
                  aria-label="Delete language"
                  onClick={() =>
                    onChange({
                      ...resume,
                      languages: resume.languages.filter((l) => l.id !== lang.id),
                    })
                  }
                  className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 self-end sm:self-center"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 11: ACHIEVEMENTS AND AWARDS */}
      {activeSection === 'achievements' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">
              11. Achievements & Awards
            </h3>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...resume,
                  achievements: [
                    ...resume.achievements,
                    {
                      id: generateId(),
                      title: '',
                      issuer: '',
                      year: '',
                      description: '',
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Achievement</span>
            </button>
          </div>

          {resume.achievements.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              No awards or achievements added yet.
            </div>
          )}

          <div className="space-y-3">
            {resume.achievements.map((ach: AchievementItem, idx) => (
              <div
                key={ach.id}
                className="rounded-xl border border-slate-200 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 tabular-nums">
                    Achievement #{idx + 1}
                  </span>
                  <button
                    type="button"
                    aria-label="Delete achievement"
                    onClick={() =>
                      onChange({
                        ...resume,
                        achievements: resume.achievements.filter(
                          (a) => a.id !== ach.id
                        ),
                      })
                    }
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Award / Achievement Title
                    </label>
                    <input
                      type="text"
                      value={ach.title}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          achievements: resume.achievements.map((a) =>
                            a.id === ach.id ? { ...a, title: e.target.value } : a
                          ),
                        })
                      }
                      placeholder="e.g., Best Capstone Project Award"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Issuer
                      </label>
                      <input
                        type="text"
                        value={ach.issuer}
                        onChange={(e) =>
                          onChange({
                            ...resume,
                            achievements: resume.achievements.map((a) =>
                              a.id === ach.id ? { ...a, issuer: e.target.value } : a
                            ),
                          })
                        }
                        placeholder="Organization"
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Year
                      </label>
                      <input
                        type="text"
                        value={ach.year}
                        onChange={(e) =>
                          onChange({
                            ...resume,
                            achievements: resume.achievements.map((a) =>
                              a.id === ach.id ? { ...a, year: e.target.value } : a
                            ),
                          })
                        }
                        placeholder="2025"
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Brief Context
                    </label>
                    <input
                      type="text"
                      value={ach.description}
                      onChange={(e) =>
                        onChange({
                          ...resume,
                          achievements: resume.achievements.map((a) =>
                            a.id === ach.id ? { ...a, description: e.target.value } : a
                          ),
                        })
                      }
                      placeholder="What the recognition was awarded for..."
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
