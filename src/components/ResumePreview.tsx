import React, { useRef, useState } from 'react';
import {
  Download,
  Eye,
  EyeOff,
  Loader2,
  Printer,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ResumeData,
  ResumeFontId,
  TemplateId,
  ThemeColorId,
} from '../types/resume';
import {
  FONT_OPTIONS,
  TEMPLATE_METADATA,
  THEME_COLORS,
} from '../utils/resumeHelpers';
import { TemplateRenderer } from './TemplateRenderer';

interface ResumePreviewProps {
  resume: ResumeData;
  exportingPdf: boolean;
  onDownloadPdf: () => void;
  onChangeDesign: (design: ResumeData['design']) => void;
}

export const ResumePreview: React.FC<ResumePreviewProps> = ({
  resume,
  exportingPdf,
  onDownloadPdf,
  onChangeDesign,
}) => {
  const [zoom, setZoom] = useState<number>(0.72);
  const printSheetWrapRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex h-full flex-col">
      {/* Live Preview Controls Bar */}
      <div className="no-print border-b border-slate-200 bg-white px-4 py-3 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Select resume template"
              value={resume.design.templateId}
              onChange={(e) =>
                onChangeDesign({
                  ...resume.design,
                  templateId: e.target.value as TemplateId,
                })
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-indigo-600 focus:outline-none"
            >
              {TEMPLATE_METADATA.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Select resume font"
              value={resume.design.fontFamily}
              onChange={(e) =>
                onChangeDesign({
                  ...resume.design,
                  fontFamily: e.target.value as ResumeFontId,
                })
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-indigo-600 focus:outline-none"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() =>
                onChangeDesign({
                  ...resume.design,
                  showPhoto: !resume.design.showPhoto,
                })
              }
              title="Toggle profile photo visibility"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              {resume.design.showPhoto ? (
                <Eye className="h-3.5 w-3.5 text-indigo-600" />
              ) : (
                <EyeOff className="h-3.5 w-3.5 text-slate-400" />
              )}
              <span>Photo</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print</span>
            </button>
            <button
              type="button"
              disabled={exportingPdf}
              onClick={onDownloadPdf}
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

        {/* Theme Colors & Zoom Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-medium text-slate-500">Accent:</span>
            <div className="flex items-center gap-1.5">
              {THEME_COLORS.map((c) => {
                const selected = resume.design.themeColor === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-label={`Select ${c.label} theme color`}
                    title={c.label}
                    onClick={() =>
                      onChangeDesign({
                        ...resume.design,
                        themeColor: c.id as ThemeColorId,
                      })
                    }
                    style={{ backgroundColor: c.primary }}
                    className={`h-5 w-5 rounded-full transition-transform ${
                      selected
                        ? 'ring-2 ring-slate-900 ring-offset-2 scale-110'
                        : 'hover:scale-105'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.1).toFixed(2))))}
              className="rounded-md border border-slate-200 p-1 text-slate-600 hover:bg-slate-50"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="w-12 text-center text-xs font-medium text-slate-600 tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => setZoom((z) => Math.min(1.1, Number((z + 0.1).toFixed(2))))}
              className="rounded-md border border-slate-200 p-1 text-slate-600 hover:bg-slate-50"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Live A4 Canvas Viewport */}
      <div
        id="resume-print-container"
        className="flex-1 overflow-auto bg-[#E8ECF6] p-6 flex justify-center items-start"
      >
        <div
          ref={printSheetWrapRef}
          style={{
            width: `${Math.round(794 * zoom)}px`,
            minHeight: `${Math.round(1123 * zoom)}px`,
          }}
          className="relative shrink-0"
        >
          <div
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'top left',
            }}
            className="shadow-xl ring-1 ring-slate-900/5"
          >
            <TemplateRenderer resume={resume} />
          </div>
        </div>
      </div>
    </div>
  );
};
