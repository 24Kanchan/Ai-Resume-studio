import React, { useState } from 'react';
import {
  ArrowRight,
  FileSearch,
  Gauge,
  GitCompareArrows,
  LayoutTemplate,
  Mail,
  Sparkles,
  Target,
  Wand2,
} from 'lucide-react';
import { AppView, TemplateId } from '../types/resume';
import { TEMPLATE_METADATA, createSampleResume } from '../utils/resumeHelpers';
import { TemplateRenderer } from '../components/TemplateRenderer';
import { AiToolTab } from '../components/AIAssistantPanel';

interface LandingPageProps {
  onCreateResume: (templateId?: TemplateId) => void;
  onNavigate: (view: AppView) => void;
  onOpenAiTool: (tool: AiToolTab) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onCreateResume,
  onNavigate,
  onOpenAiTool,
}) => {
  const [heroImgError, setHeroImgError] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>('modern-professional');

  const previewSample = React.useMemo(() => {
    return createSampleResume(selectedTemplate);
  }, [selectedTemplate]);

  const activeTemplateMeta =
    TEMPLATE_METADATA.find((t) => t.id === selectedTemplate) || TEMPLATE_METADATA[0];

  const aiCapabilities: Array<{
    title: string;
    description: string;
    icon: React.ElementType;
    actionLabel: string;
    accentClass: string;
    onClick: () => void;
  }> = [
    {
      title: 'Summary & Objective Writer',
      description:
        'Generate tailored summaries for fresher or experienced candidates grounded in your real profile.',
      icon: Target,
      actionLabel: 'Write Summary',
      accentClass: 'bg-indigo-50 text-indigo-700',
      onClick: () => onCreateResume('modern-professional'),
    },
    {
      title: 'Bullet Point Improver',
      description:
        'Refine plain role descriptions with strong action verbs and your metrics—never fabricated claims.',
      icon: Wand2,
      actionLabel: 'Refine Experience',
      accentClass: 'bg-blue-50 text-blue-700',
      onClick: () => onCreateResume('modern-professional'),
    },
    {
      title: 'Skills Recommendation',
      description:
        'Surface relevant technical and soft skills for your target role and add them in one click.',
      icon: Sparkles,
      actionLabel: 'Suggest Skills',
      accentClass: 'bg-indigo-50 text-indigo-700',
      onClick: () => onCreateResume('modern-professional'),
    },
    {
      title: 'AI Resume Analyzer',
      description:
        'Spot missing details, phrasing inconsistencies, and structural improvements before applying.',
      icon: FileSearch,
      actionLabel: 'Analyze Draft',
      accentClass: 'bg-blue-50 text-blue-700',
      onClick: () => onOpenAiTool('analyzer'),
    },
    {
      title: 'ATS Compatibility Check',
      description:
        'Compare your resume to a job posting for keyword coverage and an estimated 0–100 score.',
      icon: Gauge,
      actionLabel: 'Check ATS Fit',
      accentClass: 'bg-indigo-50 text-indigo-700',
      onClick: () => onOpenAiTool('ats'),
    },
    {
      title: 'Job Matcher & Cover Letter',
      description:
        'Identify matching vs. missing skills and draft an editable cover letter ready for PDF export.',
      icon: GitCompareArrows,
      actionLabel: 'Draft Letter',
      accentClass: 'bg-blue-50 text-blue-700',
      onClick: () => onOpenAiTool('cover-letter'),
    },
  ];

  return (
    <div className="bg-white text-slate-900">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F4F6FD] via-white to-white">
        <div className="mx-auto max-w-[1440px] px-6 pt-14 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-sm font-semibold text-indigo-700">
                Build Your Future. One Resume at a Time.
              </p>
              <h1
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.75rem)' }}
                className="mt-4 font-display font-bold leading-[1.08] tracking-tight text-slate-900 text-balance"
              >
                Write standout resumes with{' '}
                <span className="text-indigo-700">live A4 preview</span> and Gemini AI.
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600">
                A calm, split-screen studio to organize your experience, sharpen bullet points with Gemini, switch across five clean A4 templates, and export crisp PDFs.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onCreateResume()}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                >
                  <span>Create My Resume</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-medium text-slate-700 transition-colors hover:border-indigo-200 hover:bg-indigo-50/40 hover:text-indigo-900 whitespace-nowrap shrink-0"
                >
                  <span>My Saved Resumes</span>
                </button>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-200/80 pt-6 text-xs font-medium text-slate-500">
                <span>11 Guided Sections</span>
                <span aria-hidden="true">·</span>
                <span>5 A4 Templates</span>
                <span aria-hidden="true">·</span>
                <span>ATS & Cover Letter Tools</span>
                <span aria-hidden="true">·</span>
                <span>Instant PDF Download</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl border border-indigo-100 bg-white p-2 shadow-lg shadow-indigo-950/5">
                {!heroImgError ? (
                  <img
                    src="/src/assets/images/hero_resume_studio_1795931564560.jpg"
                    alt="Minimalist career design studio workspace with resume layout sheets and laptop"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="h-full w-full rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-gradient-to-br from-indigo-50 via-white to-blue-50 p-10 text-center">
                    <LayoutTemplate className="h-12 w-12 text-indigo-700" />
                    <p className="mt-4 font-display text-lg font-semibold text-slate-900">
                      AI Resume Studio
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      Split-screen editor with live A4 preview
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SIMPLE 3-STEP WORKFLOW */}
      <section className="border-t border-slate-200/70 bg-[#F7F8FC] py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-6">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Three clear steps from draft to interview-ready PDF
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Everything stays in one focused workspace—no jumping between separate tools.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
              <div className="h-1 w-10 rounded-full bg-indigo-700" />
              <p className="mt-4 font-mono text-xs font-semibold text-indigo-700 tabular-nums">
                Step 01
              </p>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-900">
                Structure your experience
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Fill in personal details, work history, education, skills, projects, and certifications with automatic saving.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
              <div className="h-1 w-10 rounded-full bg-blue-600" />
              <p className="mt-4 font-mono text-xs font-semibold text-blue-700 tabular-nums">
                Step 02
              </p>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-900">
                Tailor & verify with Gemini
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Polish bullet points, run an ATS keyword check against a job posting, and draft a matching cover letter.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
              <div className="h-1 w-10 rounded-full bg-slate-900" />
              <p className="mt-4 font-mono text-xs font-semibold text-slate-700 tabular-nums">
                Step 03
              </p>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-900">
                Style & export A4 PDF
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Choose from five clean templates, adjust accent color and font, and download a sharp A4 PDF anytime.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE TEMPLATE SHOWCASE */}
      <section id="templates-showcase" className="mx-auto max-w-[1440px] px-6 py-16 lg:py-24">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Five clean templates built for readability
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Preview each layout live on an A4 stage before opening the editor.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onCreateResume(selectedTemplate)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 whitespace-nowrap shrink-0"
          >
            <span>Use {activeTemplateMeta.name}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Sleek Template Tab Selector */}
        <div className="mt-8 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
          {TEMPLATE_METADATA.map((tpl) => {
            const active = selectedTemplate === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelectedTemplate(tpl.id)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-[#F4F6FD] text-slate-700 hover:bg-indigo-50 hover:text-indigo-800'
                }`}
              >
                {tpl.name}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div>
              <p className="text-xs font-semibold text-indigo-700">Selected Layout</p>
              <h3 className="mt-1 font-display text-2xl font-bold text-slate-900">
                {activeTemplateMeta.name}
              </h3>
            </div>
            <p className="text-sm leading-relaxed text-slate-600">
              {activeTemplateMeta.subtitle}
            </p>
            <div className="rounded-xl border border-slate-200/80 bg-[#F7F8FC] p-4 text-xs text-slate-600 space-y-2">
              <p>
                <span className="font-semibold text-slate-900">Recommended for: </span>
                {activeTemplateMeta.recommendedFor}
              </p>
              <p>
                <span className="font-semibold text-slate-900">Customization: </span>
                6 accent palettes · 5 font pairings · Toggleable photo
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => onCreateResume(selectedTemplate)}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-800"
              >
                <span>Start with this template</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Midnight Navy Studio Stage for Crisp A4 Paper Pop */}
          <div className="lg:col-span-7 flex justify-center rounded-2xl bg-[#0F172A] p-6 sm:p-8 overflow-hidden shadow-inner">
            <div
              style={{ width: '436px', height: '618px' }}
              className="relative max-w-full overflow-hidden rounded-lg bg-white shadow-2xl ring-1 ring-white/15"
            >
              <div
                style={{
                  transform: 'scale(0.55)',
                  transformOrigin: 'top left',
                }}
              >
                <TemplateRenderer
                  resume={previewSample}
                  sheetId="landing-template-preview"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI-POWERED FEATURES */}
      <section
        id="ai-capabilities"
        className="border-t border-slate-200/70 bg-[#F7F8FC] py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1440px] px-6">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Practical Gemini AI tools, built right in
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Select any capability to open it directly inside the studio.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
            {aiCapabilities.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex flex-col justify-between border-b border-slate-200/80 pb-6"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <div
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${item.accentClass}`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <h3 className="font-display text-base font-semibold text-slate-900">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={item.onClick}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:text-indigo-800"
                    >
                      <span>{item.actionLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ARCHITECTURAL DARK CONVERSION BAND */}
      <section className="bg-[#0F172A] py-16 text-white">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-6 px-6 text-center md:flex-row md:text-left">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl text-balance">
              Ready to build your next resume?
            </h2>
            <p className="mt-2 max-w-lg text-sm text-slate-300">
              Start with a clean canvas or customize our sample resume and download a crisp A4 PDF in minutes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="rounded-xl border border-slate-700 bg-slate-800/60 px-5 py-3 text-sm font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap"
            >
              Open Dashboard
            </button>
            <button
              type="button"
              onClick={() => onCreateResume()}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-500 whitespace-nowrap"
            >
              <span>Create My Resume</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white py-9">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-display text-sm font-bold text-slate-900">
              AI Resume Studio
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Build Your Future. One Resume at a Time.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="hover:text-indigo-700"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => onCreateResume()}
              className="hover:text-indigo-700"
            >
              Builder
            </button>
            <button
              type="button"
              onClick={() => onOpenAiTool('ats')}
              className="hover:text-indigo-700"
            >
              ATS Checker
            </button>
            <button
              type="button"
              onClick={() => onOpenAiTool('cover-letter')}
              className="inline-flex items-center gap-1 hover:text-indigo-700"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Cover Letters</span>
            </button>
          </div>
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} AI Resume Studio
          </p>
        </div>
      </footer>
    </div>
  );
};
