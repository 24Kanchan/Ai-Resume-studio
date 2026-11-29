import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Eye,
  FileEdit,
  Loader2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { ResumeData } from '../types/resume';
import {
  calculateResumeCompletion,
  createEmptyResume,
  createSampleResume,
} from '../utils/resumeHelpers';
import { BuilderSectionKey, ResumeForm } from '../components/ResumeForm';
import { AIAssistantPanel, AiToolTab } from '../components/AIAssistantPanel';
import { ResumePreview } from '../components/ResumePreview';
import { ConfirmModal } from '../components/ConfirmModal';
import { downloadResumeAsPdf } from '../services/pdfService';

interface BuilderPageProps {
  resume: ResumeData;
  initialLeftMode?: 'form' | 'ai';
  initialAiTab?: AiToolTab;
  onChangeResume: (updated: ResumeData) => void;
  onBackToDashboard: () => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
}

export const BuilderPage: React.FC<BuilderPageProps> = ({
  resume,
  initialLeftMode = 'form',
  initialAiTab = 'analyzer',
  onChangeResume,
  onBackToDashboard,
  onNotify,
}) => {
  const [leftMode, setLeftMode] = useState<'form' | 'ai'>(initialLeftMode);
  const [activeSection, setActiveSection] = useState<BuilderSectionKey>('personal');
  const [mobilePane, setMobilePane] = useState<'editor' | 'preview'>('editor');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  const completion = calculateResumeCompletion(resume);

  const handleDownloadPdf = async () => {
    const sheetEl = document.getElementById('resume-print-sheet');
    if (!sheetEl) {
      onNotify('error', 'Preview unavailable', 'Could not locate the #resume-print-sheet element.');
      return;
    }

    setExportingPdf(true);
    try {
      await downloadResumeAsPdf(
        sheetEl,
        resume.personalInfo.fullName || resume.title || 'AI_Resume_Studio'
      );
      onNotify('success', 'PDF downloaded successfully');
    } catch (err) {
      onNotify(
        'error',
        'PDF export failed',
        err instanceof Error ? err.message : 'Please try Print Resume as a fallback.'
      );
    } finally {
      setExportingPdf(false);
    }
  };

  const handleClearForm = () => {
    const cleared = createEmptyResume(resume.design.templateId);
    onChangeResume({
      ...cleared,
      id: resume.id,
      createdAt: resume.createdAt,
      design: resume.design,
    });
    setConfirmClearOpen(false);
    onNotify('info', 'Form cleared', 'All resume sections have been reset.');
  };

  const handleLoadSampleIntoCurrent = () => {
    const sample = createSampleResume(resume.design.templateId);
    onChangeResume({
      ...sample,
      id: resume.id,
      createdAt: resume.createdAt,
      design: resume.design,
    });
    onNotify('success', 'Sample resume loaded', 'Edit any section to personalize it.');
  };

  return (
    <div className="flex min-h-[calc(100vh-61px)] flex-col bg-[#F7F8FC]">
      {/* Builder Workspace Sub-Header */}
      <div className="no-print border-b border-slate-200/80 bg-white px-4 py-2.5 sm:px-6">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToDashboard}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Dashboard</span>
            </button>

            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>Auto-saved</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-slate-700 tabular-nums">
                {completion.percentage}% complete ({completion.completedSections}/
                {completion.totalSections})
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mode Switcher: Resume Editor vs AI Studio */}
            <div className="inline-flex rounded-lg bg-[#F2F4FB] p-1">
              <button
                type="button"
                onClick={() => {
                  setLeftMode('form');
                  setMobilePane('editor');
                }}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  leftMode === 'form'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileEdit className="h-3.5 w-3.5" />
                <span>Editor</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setLeftMode('ai');
                  setMobilePane('editor');
                }}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  leftMode === 'ai'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>AI Suite</span>
              </button>
            </div>

            {/* Mobile Preview Toggle */}
            <button
              type="button"
              onClick={() =>
                setMobilePane((p) => (p === 'editor' ? 'preview' : 'editor'))
              }
              className="inline-flex lg:hidden items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{mobilePane === 'editor' ? 'Show Preview' : 'Show Editor'}</span>
            </button>

            <button
              type="button"
              onClick={handleLoadSampleIntoCurrent}
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <span>Load Sample</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-red-50 hover:text-red-700 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear Form</span>
            </button>

            <button
              type="button"
              disabled={exportingPdf}
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-800 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {exportingPdf ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span>{exportingPdf ? 'Exporting...' : 'Download as PDF'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Split-Screen Workspace */}
      <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 lg:grid-cols-12">
        {/* Left Side: Form / AI Suite */}
        <div
          className={`no-print border-r border-slate-200 bg-white p-5 sm:p-6 lg:col-span-6 lg:block lg:max-h-[calc(100vh-115px)] lg:overflow-y-auto ${
            mobilePane === 'editor' ? 'block' : 'hidden'
          }`}
        >
          {leftMode === 'form' ? (
            <ResumeForm
              resume={resume}
              onChange={onChangeResume}
              onNotify={onNotify}
              activeSection={activeSection}
              onSectionChange={setActiveSection}
            />
          ) : (
            <AIAssistantPanel
              resume={resume}
              initialTab={initialAiTab}
              onNotify={onNotify}
            />
          )}
        </div>

        {/* Right Side: Live A4 Resume Preview */}
        <div
          className={`lg:col-span-6 lg:block lg:max-h-[calc(100vh-115px)] lg:overflow-hidden ${
            mobilePane === 'preview' ? 'block' : 'hidden'
          }`}
        >
          <ResumePreview
            resume={resume}
            exportingPdf={exportingPdf}
            onDownloadPdf={handleDownloadPdf}
            onChangeDesign={(design) => onChangeResume({ ...resume, design })}
          />
        </div>
      </div>

      <ConfirmModal
        open={confirmClearOpen}
        title="Clear All Resume Fields?"
        message="This will clear every section in the current resume draft while keeping your selected template. You can re-enter details or load a sample resume anytime."
        confirmLabel="Clear Form"
        onConfirm={handleClearForm}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
};
