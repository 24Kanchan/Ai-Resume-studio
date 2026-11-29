import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileSearch,
  Gauge,
  GitCompareArrows,
  Loader2,
  Mail,
  Sparkles,
} from 'lucide-react';
import {
  AtsCheckResult,
  JobMatchResult,
  ResumeAnalysisResult,
  ResumeData,
} from '../types/resume';
import {
  analyzeResume,
  checkAtsCompatibility,
  generateCoverLetter,
  matchJobDescription,
} from '../services/aiService';
import {
  downloadCoverLetterAsPdf,
  downloadTextFile,
} from '../services/pdfService';

export type AiToolTab = 'analyzer' | 'ats' | 'matcher' | 'cover-letter';

interface AIAssistantPanelProps {
  resume: ResumeData;
  initialTab?: AiToolTab;
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
}

export const AIAssistantPanel: React.FC<AIAssistantPanelProps> = ({
  resume,
  initialTab = 'analyzer',
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<AiToolTab>(initialTab);
  const [jobDescription, setJobDescription] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [hiringManager, setHiringManager] = useState('');
  const [tone, setTone] = useState('Confident & Professional');

  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<ResumeAnalysisResult | null>(null);
  const [atsResult, setAtsResult] = useState<AtsCheckResult | null>(null);
  const [matchResult, setMatchResult] = useState<JobMatchResult | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [copied, setCopied] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const result = await analyzeResume(resume);
      setAnalysis(result);
      onNotify('success', 'Resume analysis complete');
    } catch (err) {
      onNotify(
        'error',
        'Resume analysis failed',
        err instanceof Error ? err.message : 'Unable to reach Gemini AI.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAtsCheck = async () => {
    if (!jobDescription.trim()) {
      onNotify('info', 'Job description needed', 'Paste a target job description first.');
      return;
    }
    setLoading(true);
    try {
      const result = await checkAtsCompatibility(resume, jobDescription);
      setAtsResult(result);
      onNotify('success', 'ATS compatibility check complete');
    } catch (err) {
      onNotify(
        'error',
        'ATS check failed',
        err instanceof Error ? err.message : 'Unable to reach Gemini AI.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleJobMatch = async () => {
    if (!jobDescription.trim()) {
      onNotify('info', 'Job description needed', 'Paste a target job description first.');
      return;
    }
    setLoading(true);
    try {
      const result = await matchJobDescription(resume, jobDescription);
      setMatchResult(result);
      onNotify('success', 'Job description comparison ready');
    } catch (err) {
      onNotify(
        'error',
        'Job matching failed',
        err instanceof Error ? err.message : 'Unable to reach Gemini AI.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateCoverLetter = async () => {
    if (!jobDescription.trim()) {
      onNotify(
        'info',
        'Job description needed',
        'Paste the job description to generate a tailored cover letter.'
      );
      return;
    }
    setLoading(true);
    try {
      const letter = await generateCoverLetter({
        resume,
        jobDescription,
        companyName,
        hiringManager,
        tone,
      });
      setCoverLetter(letter);
      onNotify('success', 'Cover letter generated');
    } catch (err) {
      onNotify(
        'error',
        'Cover letter generation failed',
        err instanceof Error ? err.message : 'Unable to reach Gemini AI.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCoverLetter = async () => {
    if (!coverLetter.trim()) return;
    try {
      await navigator.clipboard.writeText(coverLetter);
      setCopied(true);
      onNotify('success', 'Cover letter copied');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('error', 'Failed to copy to clipboard');
    }
  };

  const tabs: Array<{ key: AiToolTab; label: string; icon: React.ElementType }> = [
    { key: 'analyzer', label: 'Resume Analyzer', icon: FileSearch },
    { key: 'ats', label: 'ATS Checker', icon: Gauge },
    { key: 'matcher', label: 'Job Matcher', icon: GitCompareArrows },
    { key: 'cover-letter', label: 'Cover Letter', icon: Mail },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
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

      {/* E. AI RESUME ANALYZER */}
      {activeTab === 'analyzer' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">AI Resume Analyzer</h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Reviews completeness, grammar, clarity, and structure across your current draft.
              </p>
            </div>
            <button
              type="button"
              disabled={loading}
              onClick={handleAnalyze}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>Analyze Resume</span>
            </button>
          </div>

          {analysis && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Overall Assessment
                </h4>
                <p className="text-sm leading-relaxed text-slate-800">
                  {analysis.overallImpression}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
                  <h4 className="text-xs font-semibold text-emerald-900 mb-2">
                    Strong Points
                  </h4>
                  <ul className="list-disc pl-4 space-y-1.5 text-xs leading-relaxed text-emerald-950">
                    {analysis.strongPoints.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4">
                  <h4 className="text-xs font-semibold text-amber-900 mb-2">
                    Missing Information
                  </h4>
                  {analysis.missingInformation.length === 0 ? (
                    <p className="text-xs text-amber-900">No major missing sections detected.</p>
                  ) : (
                    <ul className="list-disc pl-4 space-y-1.5 text-xs leading-relaxed text-amber-950">
                      {analysis.missingInformation.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <h4 className="text-xs font-semibold text-slate-900 mb-2">
                    Grammar & Formatting Issues
                  </h4>
                  {analysis.grammarAndFormattingIssues.length === 0 ? (
                    <p className="text-xs text-slate-600">No significant issues detected.</p>
                  ) : (
                    <ul className="list-disc pl-4 space-y-1.5 text-xs leading-relaxed text-slate-700">
                      {analysis.grammarAndFormattingIssues.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
                  <h4 className="text-xs font-semibold text-indigo-950 mb-2">
                    Actionable Improvements
                  </h4>
                  <ul className="list-disc pl-4 space-y-1.5 text-xs leading-relaxed text-indigo-950">
                    {analysis.actionableImprovements.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SHARED JOB DESCRIPTION INPUT FOR ATS / MATCHER / COVER LETTER */}
      {activeTab !== 'analyzer' && (
        <div className="space-y-3">
          <label className="block text-xs font-semibold text-slate-700">
            Target Job Description
          </label>
          <textarea
            rows={5}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the full job posting here to run ATS checks, skill matching, or generate a cover letter..."
            className="w-full rounded-xl border border-slate-200 p-3 text-xs leading-relaxed text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>
      )}

      {/* F. ATS COMPATIBILITY CHECKER */}
      {activeTab === 'ats' && (
        <div className="space-y-4">
          <button
            type="button"
            disabled={loading}
            onClick={handleAtsCheck}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Gauge className="h-4 w-4" />
            )}
            <span>Check ATS Compatibility</span>
          </button>

          {atsResult && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Estimated ATS Compatibility
                    </p>
                    <p className="mt-1 text-3xl font-bold text-slate-900 tabular-nums">
                      {atsResult.score} <span className="text-base font-normal text-slate-500">/ 100</span>
                    </p>
                  </div>
                  <div className="h-3 w-40 overflow-hidden rounded-full bg-slate-100">
                    <div
                      style={{ width: `${atsResult.score}%` }}
                      className={`h-full transition-all ${
                        atsResult.score >= 75
                          ? 'bg-emerald-600'
                          : atsResult.score >= 50
                            ? 'bg-amber-500'
                            : 'bg-red-600'
                      }`}
                    />
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-700">
                  {atsResult.summary}
                </p>
                <p className="mt-3 rounded-lg bg-slate-50 p-2.5 text-[11px] text-slate-600">
                  {atsResult.disclaimer}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
                  <h4 className="text-xs font-semibold text-emerald-900 mb-2">
                    Matched Keywords
                  </h4>
                  <p className="text-xs leading-relaxed text-emerald-950">
                    {atsResult.matchedKeywords.length > 0
                      ? atsResult.matchedKeywords.join(', ')
                      : 'None matched yet.'}
                  </p>
                </div>
                <div className="rounded-xl border border-red-200 bg-red-50/40 p-4">
                  <h4 className="text-xs font-semibold text-red-900 mb-2">
                    Missing Keywords
                  </h4>
                  <p className="text-xs leading-relaxed text-red-950">
                    {atsResult.missingKeywords.length > 0
                      ? atsResult.missingKeywords.join(', ')
                      : 'No critical missing keywords.'}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h4 className="text-xs font-semibold text-slate-900 mb-2">
                  Improvement Suggestions
                </h4>
                <ul className="list-disc pl-4 space-y-1.5 text-xs leading-relaxed text-slate-700">
                  {atsResult.suggestions.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}

      {/* G. AI JOB DESCRIPTION MATCHER */}
      {activeTab === 'matcher' && (
        <div className="space-y-4">
          <button
            type="button"
            disabled={loading}
            onClick={handleJobMatch}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <GitCompareArrows className="h-4 w-4" />
            )}
            <span>Compare Resume to Job Description</span>
          </button>

          {matchResult && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Role Fit Overview
                </h4>
                <p className="text-xs leading-relaxed text-slate-800">
                  {matchResult.fitSummary}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
                  <h4 className="text-xs font-semibold text-emerald-900 mb-2">
                    Matching Skills
                  </h4>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-emerald-950">
                    {matchResult.matchingSkills.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4">
                  <h4 className="text-xs font-semibold text-amber-900 mb-2">
                    Missing / Gap Skills
                  </h4>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-amber-950">
                    {matchResult.missingSkills.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
                <h4 className="text-xs font-semibold text-indigo-950 mb-2">
                  Personalized Recommendations
                </h4>
                <ul className="list-disc pl-4 space-y-1.5 text-xs leading-relaxed text-indigo-950">
                  {matchResult.recommendations.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}

      {/* H. AI COVER LETTER GENERATOR */}
      {activeTab === 'cover-letter' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Target Company (optional)"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-indigo-600 focus:outline-none"
            />
            <input
              type="text"
              value={hiringManager}
              onChange={(e) => setHiringManager(e.target.value)}
              placeholder="Hiring Manager (optional)"
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-indigo-600 focus:outline-none"
            />
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-indigo-600 focus:outline-none"
            >
              <option value="Confident & Professional">Confident & Professional</option>
              <option value="Warm & Enthusiastic">Warm & Enthusiastic</option>
              <option value="Concise & Executive">Concise & Executive</option>
            </select>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleGenerateCoverLetter}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            <span>{coverLetter ? 'Regenerate Cover Letter' : 'Generate Cover Letter'}</span>
          </button>

          {coverLetter && (
            <div className="space-y-3">
              <textarea
                rows={12}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-3.5 text-xs leading-relaxed text-slate-900 focus:border-indigo-600 focus:outline-none"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyCoverLetter}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>Copy</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadCoverLetterAsPdf(
                      coverLetter,
                      resume.personalInfo.fullName || resume.title
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadTextFile(
                      coverLetter,
                      `${(resume.personalInfo.fullName || 'Cover_Letter').replace(/\s+/g, '_')}.txt`
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download .TXT</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
