import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Copy,
  FilePlus2,
  FileSearch,
  FileText,
  Gauge,
  GitCompareArrows,
  Mail,
  Pencil,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ResumeData, TemplateId } from '../types/resume';
import {
  TEMPLATE_METADATA,
  THEME_COLORS,
  calculateResumeCompletion,
  formatRelativeDate,
} from '../utils/resumeHelpers';
import { ConfirmModal } from '../components/ConfirmModal';
import { AiToolTab } from '../components/AIAssistantPanel';

interface DashboardPageProps {
  resumes: ResumeData[];
  activeResumeId: string | null;
  onCreateBlank: (templateId?: TemplateId) => void;
  onCreateSample: (templateId?: TemplateId) => void;
  onOpenResume: (id: string) => void;
  onDuplicateResume: (id: string) => void;
  onDeleteResume: (id: string) => void;
  onOpenAiToolForResume: (id: string, tool: AiToolTab) => void;
}

const TemplateMiniWireframe: React.FC<{ templateId: TemplateId }> = ({ templateId }) => {
  if (templateId === 'modern-professional') {
    return (
      <div className="flex h-16 w-full overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="w-1/3 bg-indigo-900 p-1.5 space-y-1">
          <div className="h-2.5 w-2.5 rounded-full bg-indigo-300/70 mx-auto" />
          <div className="h-1 w-full rounded bg-white/30" />
          <div className="h-1 w-4/5 rounded bg-white/20" />
        </div>
        <div className="flex-1 p-2 space-y-1.5">
          <div className="h-1.5 w-3/4 rounded bg-slate-800" />
          <div className="h-1 w-1/2 rounded bg-indigo-600/70" />
          <div className="h-1 w-full rounded bg-slate-200 mt-2" />
          <div className="h-1 w-5/6 rounded bg-slate-200" />
        </div>
      </div>
    );
  }
  if (templateId === 'corporate-executive') {
    return (
      <div className="flex h-16 w-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="h-5 w-full bg-slate-900 px-2 py-1 flex items-center justify-between">
          <div className="h-1.5 w-1/2 rounded bg-white/85" />
          <div className="h-2.5 w-2.5 rounded-xs bg-blue-400/70" />
        </div>
        <div className="p-2 space-y-1.5">
          <div className="h-1 w-full rounded bg-slate-200" />
          <div className="h-1 w-4/5 rounded bg-slate-200" />
          <div className="h-1 w-2/3 rounded bg-slate-200" />
        </div>
      </div>
    );
  }
  if (templateId === 'creative-resume') {
    return (
      <div className="flex h-16 w-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white p-1.5 space-y-1.5">
        <div className="h-4 w-full rounded bg-indigo-50 border border-indigo-200/70 px-1.5 flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-sm bg-indigo-600" />
          <div className="h-1 w-1/2 rounded bg-indigo-900/70" />
        </div>
        <div className="grid grid-cols-3 gap-1.5 flex-1">
          <div className="col-span-2 space-y-1">
            <div className="h-1 w-full rounded bg-slate-200" />
            <div className="h-1 w-5/6 rounded bg-slate-200" />
          </div>
          <div className="rounded bg-blue-50/80" />
        </div>
      </div>
    );
  }
  if (templateId === 'minimal-clean') {
    return (
      <div className="flex h-16 w-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white p-2 space-y-1.5">
        <div className="h-1.5 w-1/2 rounded bg-slate-900" />
        <div className="h-px w-full bg-slate-200" />
        <div className="grid grid-cols-3 gap-2">
          <div className="h-1 w-full rounded bg-slate-300" />
          <div className="col-span-2 space-y-1">
            <div className="h-1 w-full rounded bg-slate-200" />
            <div className="h-1 w-3/4 rounded bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="flex h-16 w-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white p-2 space-y-1.5">
      <div className="h-1.5 w-2/3 mx-auto rounded bg-slate-900" />
      <div className="h-px w-full bg-slate-800" />
      <div className="h-1 w-full rounded bg-slate-200" />
      <div className="h-1 w-5/6 rounded bg-slate-200" />
      <div className="h-1 w-3/4 rounded bg-slate-200" />
    </div>
  );
};

export const DashboardPage: React.FC<DashboardPageProps> = ({
  resumes,
  activeResumeId,
  onCreateBlank,
  onCreateSample,
  onOpenResume,
  onDuplicateResume,
  onDeleteResume,
  onOpenAiToolForResume,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'complete' | 'in-progress'>('all');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const sortedResumes = useMemo(() => {
    return [...resumes].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }, [resumes]);

  const filteredResumes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedResumes.filter((r) => {
      const completion = calculateResumeCompletion(r).percentage;
      if (filterMode === 'complete' && completion < 70) return false;
      if (filterMode === 'in-progress' && completion >= 70) return false;

      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.personalInfo.fullName.toLowerCase().includes(q) ||
        r.personalInfo.professionalTitle.toLowerCase().includes(q)
      );
    });
  }, [sortedResumes, searchQuery, filterMode]);

  const activeResume =
    sortedResumes.find((r) => r.id === activeResumeId) || sortedResumes[0] || null;

  const activeCompletion = activeResume
    ? calculateResumeCompletion(activeResume)
    : null;

  const deleteTarget = resumes.find((r) => r.id === deleteTargetId);

  return (
    <div className="min-h-[calc(100vh-61px)] bg-[#F7F8FC]">
      <div className="mx-auto max-w-[1440px] px-6 py-8 space-y-10">
        {/* Welcome Header */}
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Your Resume Workspace
            </h1>
            <p className="mt-1 text-sm text-slate-600 tabular-nums">
              {resumes.length} saved {resumes.length === 1 ? 'resume' : 'resumes'} · Auto-saved locally in your browser
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onCreateSample('modern-professional')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-indigo-200 hover:bg-indigo-50/40 whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-4 w-4 text-indigo-700" />
              <span>Load Sample</span>
            </button>
            <button
              type="button"
              onClick={() => onCreateBlank('modern-professional')}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-800 whitespace-nowrap shrink-0"
            >
              <FilePlus2 className="h-4 w-4" />
              <span>Create New Resume</span>
            </button>
          </div>
        </section>

        {/* Focal Active Draft (Midnight Navy Anchor) + AI Assistant */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Active Resume & Completion */}
          <div className="flex flex-col justify-between rounded-2xl bg-[#0F172A] p-6 text-white shadow-sm lg:col-span-5">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-indigo-300">
                    Active Draft
                  </p>
                  <h2 className="mt-1 font-display text-lg font-bold text-white">
                    {activeResume
                      ? activeResume.title ||
                        activeResume.personalInfo.fullName ||
                        'Untitled Resume'
                      : 'No active resume yet'}
                  </h2>
                </div>
                {activeCompletion && (
                  <span className="font-mono text-2xl font-bold text-white tabular-nums">
                    {activeCompletion.percentage}%
                  </span>
                )}
              </div>

              {activeResume && activeCompletion ? (
                <div className="mt-5 space-y-3">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      style={{ width: `${activeCompletion.percentage}%` }}
                      className="h-full bg-gradient-to-r from-indigo-400 to-blue-400 transition-all"
                    />
                  </div>
                  <p className="text-xs text-slate-300 tabular-nums">
                    {activeCompletion.completedSections} of {activeCompletion.totalSections} sections complete
                    {activeCompletion.missingLabels.length > 0
                      ? ` · Next: ${activeCompletion.missingLabels.slice(0, 3).join(', ')}`
                      : ' · Ready to export'}
                  </p>
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-300">
                  Start a new resume or load the sample template to track progress here.
                </p>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800">
              {activeResume ? (
                <button
                  type="button"
                  onClick={() => onOpenResume(activeResume.id)}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-indigo-50"
                >
                  <Pencil className="h-3.5 w-3.5 text-indigo-700" />
                  <span>Continue Editing</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onCreateBlank()}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  <FilePlus2 className="h-3.5 w-3.5" />
                  <span>Create First Resume</span>
                </button>
              )}
            </div>
          </div>

          {/* AI Resume Assistant */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 lg:col-span-7">
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  AI Resume Assistant
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {activeResume
                    ? `Run Gemini AI tools on "${activeResume.title || 'Active Draft'}"`
                    : 'Create a resume to unlock AI reviews and ATS scoring'}
                </p>
              </div>
            </div>

            <div className="mt-2 grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-2 sm:divide-y-0 sm:gap-x-6">
              {[
                {
                  key: 'analyzer' as AiToolTab,
                  label: 'AI Resume Analyzer',
                  desc: 'Spot missing details & phrasing fixes',
                  icon: FileSearch,
                  badgeBg: 'bg-indigo-50 text-indigo-700',
                },
                {
                  key: 'ats' as AiToolTab,
                  label: 'ATS Compatibility Check',
                  desc: 'Score 0–100 & missing keywords',
                  icon: Gauge,
                  badgeBg: 'bg-blue-50 text-blue-700',
                },
                {
                  key: 'matcher' as AiToolTab,
                  label: 'Job Description Matcher',
                  desc: 'Compare skills against any posting',
                  icon: GitCompareArrows,
                  badgeBg: 'bg-blue-50 text-blue-700',
                },
                {
                  key: 'cover-letter' as AiToolTab,
                  label: 'Cover Letter Generator',
                  desc: 'Draft & export a tailored letter',
                  icon: Mail,
                  badgeBg: 'bg-indigo-50 text-indigo-700',
                },
              ].map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.key}
                    type="button"
                    disabled={!activeResume}
                    onClick={() =>
                      activeResume && onOpenAiToolForResume(activeResume.id, tool.key)
                    }
                    className="group flex items-center justify-between gap-3 rounded-xl px-2 py-3.5 text-left transition-colors hover:bg-[#F7F8FC] disabled:opacity-45"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${tool.badgeBg}`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700">
                          {tool.label}
                        </p>
                        <p className="text-xs text-slate-500">{tool.desc}</p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-indigo-700 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Unified Saved & Recent Resumes Section */}
        <section className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Saved Resumes
            </h2>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by title or role..."
                  className="w-56 rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-1.5 text-xs text-slate-900 focus:border-indigo-700 focus:outline-none"
                />
              </div>

              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'complete', label: 'Ready (70%+)' },
                    { id: 'in-progress', label: 'In Progress' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterMode(tab.id)}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      filterMode === tab.id
                        ? 'bg-indigo-700 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredResumes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <svg
                className="mx-auto h-14 w-14 text-indigo-200"
                viewBox="0 0 64 64"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="14"
                  y="8"
                  width="36"
                  height="48"
                  rx="4"
                  stroke="currentColor"
                  strokeWidth="2.5"
                />
                <line x1="22" y1="20" x2="42" y2="20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="22" y1="29" x2="42" y2="29" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="22" y1="38" x2="34" y2="38" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
              <h3 className="mt-4 font-display text-base font-semibold text-slate-900">
                {resumes.length === 0 ? 'No saved resumes yet' : 'No matching resumes'}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                {resumes.length === 0
                  ? 'Create a fresh resume or load our sample draft to explore templates and AI feedback.'
                  : 'Try clearing your search term or switching filters.'}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onCreateBlank()}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-800"
                >
                  <FilePlus2 className="h-4 w-4" />
                  <span>Create First Resume</span>
                </button>
                {resumes.length === 0 && (
                  <button
                    type="button"
                    onClick={() => onCreateSample()}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <FileText className="h-4 w-4" />
                    <span>Load Sample Resume</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredResumes.map((r, index) => {
                const tpl = TEMPLATE_METADATA.find((t) => t.id === r.design.templateId);
                const accent =
                  THEME_COLORS.find((c) => c.id === r.design.themeColor)?.primary ||
                  '#4338CA';
                const comp = calculateResumeCompletion(r).percentage;
                return (
                  <div
                    key={r.id}
                    className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition-all hover:border-indigo-200 hover:shadow-sm"
                  >
                    <div>
                      <div style={{ backgroundColor: accent }} className="h-1 w-full" />
                      <div className="p-5">
                        <div className="min-w-0">
                          <h3 className="font-display text-base font-semibold text-slate-900 truncate">
                            {r.title || r.personalInfo.fullName || 'Untitled Resume'}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-500 truncate">
                            {r.personalInfo.professionalTitle || 'Target role not set'}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center gap-2.5">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                            <div
                              style={{ width: `${comp}%` }}
                              className="h-full bg-gradient-to-r from-indigo-600 to-blue-600"
                            />
                          </div>
                          <span className="text-xs font-semibold text-slate-700 tabular-nums">
                            {comp}%
                          </span>
                        </div>

                        <p className="mt-3 text-xs text-slate-500 tabular-nums">
                          {index === 0 && !searchQuery && filterMode === 'all' ? 'Recent · ' : ''}
                          {tpl?.name || 'Modern'} · {formatRelativeDate(r.updatedAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/40 px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => onOpenResume(r.id)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-700 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenAiToolForResume(r.id, 'ats')}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:border-indigo-200 hover:text-indigo-700 whitespace-nowrap"
                      >
                        ATS Check
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicateResume(r.id)}
                        title="Duplicate resume"
                        aria-label="Duplicate resume"
                        className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTargetId(r.id)}
                        title="Delete resume"
                        aria-label="Delete resume"
                        className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Available Templates with Miniature Structural Previews */}
        <section className="space-y-4 border-t border-slate-200/80 pt-8">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Start from a Template
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {TEMPLATE_METADATA.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onCreateBlank(tpl.id)}
                className="group flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 text-left transition-all hover:border-indigo-400 hover:shadow-xs"
              >
                <div className="space-y-3">
                  <TemplateMiniWireframe templateId={tpl.id} />
                  <div>
                    <h3 className="font-display text-sm font-semibold text-slate-900 group-hover:text-indigo-700">
                      {tpl.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {tpl.subtitle}
                    </p>
                  </div>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-700">
                  <span>Use template</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <ConfirmModal
        open={Boolean(deleteTargetId)}
        title="Delete Saved Resume"
        message={`Are you sure you want to delete "${
          deleteTarget?.title || deleteTarget?.personalInfo.fullName || 'this resume'
        }"? This cannot be undone.`}
        confirmLabel="Delete Resume"
        onConfirm={() => {
          if (deleteTargetId) {
            onDeleteResume(deleteTargetId);
          }
          setDeleteTargetId(null);
        }}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
