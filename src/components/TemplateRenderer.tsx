import React, { useState } from 'react';
import {
  Globe,
  Linkedin,
  Github,
  Mail,
  MapPin,
  Phone,
  User,
} from 'lucide-react';
import { ResumeData } from '../types/resume';
import {
  FONT_OPTIONS,
  THEME_COLORS,
  sanitizeExternalUrl,
} from '../utils/resumeHelpers';

interface TemplateRendererProps {
  resume: ResumeData;
  sheetId?: string;
}

function splitBullets(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.replace(/^[•\-*]\s*/, '').trim())
    .filter(Boolean);
}

export const TemplateRenderer: React.FC<TemplateRendererProps> = ({
  resume,
  sheetId = 'resume-print-sheet',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const color =
    THEME_COLORS.find((c) => c.id === resume.design.themeColor) || THEME_COLORS[0];
  const font =
    FONT_OPTIONS.find((f) => f.id === resume.design.fontFamily) || FONT_OPTIONS[0];
  const templateId = resume.design.templateId;

  const p = resume.personalInfo;
  const hasPhoto = Boolean(resume.design.showPhoto && p.photoUrl && !imgFailed);

  const filledWork = resume.workExperience.filter(
    (w) => w.company || w.jobTitle || w.responsibilities || w.achievements
  );
  const filledEdu = resume.education.filter(
    (e) => e.degree || e.institution || e.graduationYear || e.score
  );
  const filledProjects = resume.projects.filter(
    (pr) => pr.title || pr.description || pr.technologies || pr.contributions
  );
  const filledCerts = resume.certifications.filter((c) => c.name || c.issuer);
  const filledLangs = resume.languages.filter((l) => l.language);
  const filledAchievements = resume.achievements.filter(
    (a) => a.title || a.description
  );

  const contactItems = [
    p.email ? { icon: Mail, text: p.email, href: `mailto:${p.email}` } : null,
    p.phone ? { icon: Phone, text: p.phone, href: '' } : null,
    p.address ? { icon: MapPin, text: p.address, href: '' } : null,
    p.linkedin
      ? { icon: Linkedin, text: p.linkedin, href: sanitizeExternalUrl(p.linkedin) }
      : null,
    p.github
      ? { icon: Github, text: p.github, href: sanitizeExternalUrl(p.github) }
      : null,
    p.portfolio
      ? { icon: Globe, text: p.portfolio, href: sanitizeExternalUrl(p.portfolio) }
      : null,
  ].filter(Boolean) as Array<{ icon: React.ElementType; text: string; href: string }>;

  const renderAvatar = (sizePx: number, roundedClass: string, borderCol?: string) => {
    if (!resume.design.showPhoto) return null;
    if (hasPhoto) {
      return (
        <img
          src={p.photoUrl}
          alt={p.fullName || 'Candidate portrait'}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          style={{
            width: `${sizePx}px`,
            height: `${sizePx}px`,
            objectFit: 'cover',
            borderColor: borderCol || color.border,
          }}
          className={`${roundedClass} border-2 shrink-0`}
        />
      );
    }
    return (
      <div
        style={{
          width: `${sizePx}px`,
          height: `${sizePx}px`,
          backgroundColor: color.tint,
          color: color.primary,
          borderColor: borderCol || color.border,
        }}
        className={`${roundedClass} border flex items-center justify-center shrink-0`}
      >
        <User className="h-1/2 w-1/2" />
      </div>
    );
  };

  const renderExperienceList = (accentColor: string) => {
    if (filledWork.length === 0) return null;
    return (
      <div className="space-y-3.5">
        {filledWork.map((exp) => {
          const respBullets = splitBullets(exp.responsibilities);
          const achBullets = splitBullets(exp.achievements);
          return (
            <div key={exp.id} className="break-inside-avoid">
              <div className="flex items-baseline justify-between gap-4">
                <h4 className="text-[13px] font-bold text-[#0f172a]">
                  {exp.jobTitle || 'Role Title'}
                </h4>
                {exp.duration && (
                  <span className="text-[11px] font-medium text-[#64748b] shrink-0 tabular-nums">
                    {exp.duration}
                  </span>
                )}
              </div>
              {exp.company && (
                <p
                  className="text-[12px] font-semibold"
                  style={{ color: accentColor }}
                >
                  {exp.company}
                </p>
              )}
              {respBullets.length > 0 && (
                <ul className="mt-1.5 list-disc pl-4 space-y-1 text-[11.5px] leading-[1.45] text-[#334155]">
                  {respBullets.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              )}
              {achBullets.length > 0 && (
                <ul className="mt-1 list-disc pl-4 space-y-1 text-[11.5px] leading-[1.45] text-[#1e293b]">
                  {achBullets.map((line, i) => (
                    <li key={i}>
                      <span className="font-semibold">Key Achievement: </span>
                      {line}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const renderProjectsList = (accentColor: string) => {
    if (filledProjects.length === 0) return null;
    return (
      <div className="space-y-3">
        {filledProjects.map((proj) => (
          <div key={proj.id} className="break-inside-avoid">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="text-[12.5px] font-bold text-[#0f172a]">
                {proj.title || 'Project'}
              </h4>
              {proj.technologies && (
                <span
                  className="text-[10.5px] font-medium"
                  style={{ color: accentColor }}
                >
                  {proj.technologies}
                </span>
              )}
            </div>
            {proj.description && (
              <p className="mt-0.5 text-[11.5px] leading-[1.45] text-[#334155]">
                {proj.description}
              </p>
            )}
            {proj.contributions && (
              <p className="mt-0.5 text-[11.5px] leading-[1.45] text-[#1e293b]">
                <span className="font-semibold">Impact: </span>
                {proj.contributions}
              </p>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderEducationList = () => {
    if (filledEdu.length === 0) return null;
    return (
      <div className="space-y-2.5">
        {filledEdu.map((edu) => (
          <div key={edu.id} className="break-inside-avoid">
            <div className="flex items-baseline justify-between gap-3">
              <h4 className="text-[12.5px] font-bold text-[#0f172a]">
                {edu.degree || 'Degree'}
              </h4>
              {edu.graduationYear && (
                <span className="text-[11px] font-medium text-[#64748b] tabular-nums shrink-0">
                  {edu.graduationYear}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#334155]">
              <span>{edu.institution}</span>
              {edu.score && (
                <span className="font-medium text-[#0f172a] tabular-nums">
                  {edu.score}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderCertificationsList = () => {
    if (filledCerts.length === 0) return null;
    return (
      <ul className="space-y-1.5 text-[11.5px] text-[#334155]">
        {filledCerts.map((cert) => (
          <li key={cert.id} className="flex items-baseline justify-between gap-3">
            <span>
              <span className="font-semibold text-[#0f172a]">{cert.name}</span>
              {cert.issuer ? ` — ${cert.issuer}` : ''}
              {cert.credentialId ? ` (ID: ${cert.credentialId})` : ''}
            </span>
            {cert.year && (
              <span className="text-[11px] text-[#64748b] tabular-nums shrink-0">
                {cert.year}
              </span>
            )}
          </li>
        ))}
      </ul>
    );
  };

  const renderAchievementsList = () => {
    if (filledAchievements.length === 0) return null;
    return (
      <ul className="space-y-1.5 text-[11.5px] text-[#334155]">
        {filledAchievements.map((ach) => (
          <li key={ach.id}>
            <span className="font-semibold text-[#0f172a]">{ach.title}</span>
            {ach.issuer || ach.year
              ? ` (${[ach.issuer, ach.year].filter(Boolean).join(', ')})`
              : ''}
            {ach.description ? ` — ${ach.description}` : ''}
          </li>
        ))}
      </ul>
    );
  };

  // TEMPLATE 1: MODERN PROFESSIONAL (Two-column sidebar)
  if (templateId === 'modern-professional') {
    return (
      <div
        id={sheetId}
        style={{ fontFamily: font.cssFamily }}
        className="resume-a4-sheet grid grid-cols-[240px_1fr] bg-white text-[#0f172a]"
      >
        {/* Left Sidebar */}
        <aside
          style={{ backgroundColor: color.secondary, color: '#ffffff' }}
          className="flex flex-col gap-5 p-7"
        >
          {resume.design.showPhoto && (
            <div className="flex justify-center">
              {renderAvatar(108, 'rounded-full', 'rgba(255,255,255,0.35)')}
            </div>
          )}

          <div>
            <h3 className="border-b border-white/20 pb-1.5 text-[11px] font-bold tracking-wider uppercase text-white/85">
              Contact
            </h3>
            <div className="mt-2.5 space-y-2 text-[11px] text-white/90">
              {contactItems.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className="flex items-start gap-2 break-all">
                    <Icon className="h-3.5 w-3.5 mt-0.5 shrink-0 text-white/75" />
                    <span>{item.text}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {resume.technicalSkills.length > 0 && (
            <div>
              <h3 className="border-b border-white/20 pb-1.5 text-[11px] font-bold tracking-wider uppercase text-white/85">
                Technical Skills
              </h3>
              <ul className="mt-2.5 space-y-1 text-[11px] text-white/90">
                {resume.technicalSkills.map((skill, idx) => (
                  <li key={idx} className="leading-snug">
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {resume.softSkills.length > 0 && (
            <div>
              <h3 className="border-b border-white/20 pb-1.5 text-[11px] font-bold tracking-wider uppercase text-white/85">
                Core Strengths
              </h3>
              <ul className="mt-2.5 space-y-1 text-[11px] text-white/90">
                {resume.softSkills.map((skill, idx) => (
                  <li key={idx} className="leading-snug">
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {filledLangs.length > 0 && (
            <div>
              <h3 className="border-b border-white/20 pb-1.5 text-[11px] font-bold tracking-wider uppercase text-white/85">
                Languages
              </h3>
              <ul className="mt-2.5 space-y-1 text-[11px] text-white/90">
                {filledLangs.map((lang) => (
                  <li key={lang.id}>
                    <span className="font-medium">{lang.language}</span>
                    {lang.proficiency ? ` · ${lang.proficiency}` : ''}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>

        {/* Main Content */}
        <main className="flex flex-col gap-5 p-8">
          <header
            style={{ borderBottomColor: color.border }}
            className="border-b pb-4"
          >
            <h1 className="text-[26px] font-bold leading-tight text-[#0f172a]">
              {p.fullName || 'Your Full Name'}
            </h1>
            {p.professionalTitle && (
              <p
                style={{ color: color.primary }}
                className="mt-1 text-[14px] font-semibold"
              >
                {p.professionalTitle}
              </p>
            )}
          </header>

          {resume.summary && (
            <section>
              <h2
                style={{ color: color.primary }}
                className="text-[11.5px] font-bold tracking-wider uppercase mb-1.5"
              >
                Professional Summary
              </h2>
              <p className="text-[11.5px] leading-[1.55] text-[#334155]">
                {resume.summary}
              </p>
            </section>
          )}

          {resume.objective && (
            <section>
              <h2
                style={{ color: color.primary }}
                className="text-[11.5px] font-bold tracking-wider uppercase mb-1.5"
              >
                Career Objective
              </h2>
              <p className="text-[11.5px] leading-[1.55] text-[#334155]">
                {resume.objective}
              </p>
            </section>
          )}

          {filledWork.length > 0 && (
            <section>
              <h2
                style={{ color: color.primary }}
                className="text-[11.5px] font-bold tracking-wider uppercase mb-2"
              >
                Work Experience
              </h2>
              {renderExperienceList(color.primary)}
            </section>
          )}

          {filledProjects.length > 0 && (
            <section>
              <h2
                style={{ color: color.primary }}
                className="text-[11.5px] font-bold tracking-wider uppercase mb-2"
              >
                Projects
              </h2>
              {renderProjectsList(color.primary)}
            </section>
          )}

          {filledEdu.length > 0 && (
            <section>
              <h2
                style={{ color: color.primary }}
                className="text-[11.5px] font-bold tracking-wider uppercase mb-2"
              >
                Education
              </h2>
              {renderEducationList()}
            </section>
          )}

          {filledCerts.length > 0 && (
            <section>
              <h2
                style={{ color: color.primary }}
                className="text-[11.5px] font-bold tracking-wider uppercase mb-1.5"
              >
                Certifications
              </h2>
              {renderCertificationsList()}
            </section>
          )}

          {filledAchievements.length > 0 && (
            <section>
              <h2
                style={{ color: color.primary }}
                className="text-[11.5px] font-bold tracking-wider uppercase mb-1.5"
              >
                Achievements & Awards
              </h2>
              {renderAchievementsList()}
            </section>
          )}
        </main>
      </div>
    );
  }

  // TEMPLATE 2: MINIMAL AND CLEAN
  if (templateId === 'minimal-clean') {
    return (
      <div
        id={sheetId}
        style={{ fontFamily: font.cssFamily }}
        className="resume-a4-sheet bg-white px-11 py-10 text-[#0f172a]"
      >
        <header className="flex items-start justify-between gap-6 border-b border-[#e2e8f0] pb-5">
          <div>
            <h1 className="text-[28px] font-semibold tracking-tight text-[#0f172a]">
              {p.fullName || 'Your Full Name'}
            </h1>
            {p.professionalTitle && (
              <p className="mt-1 text-[13.5px] font-medium" style={{ color: color.primary }}>
                {p.professionalTitle}
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#475569]">
              {contactItems.map((item, idx) => (
                <span key={idx}>
                  {idx > 0 && <span className="mr-3 text-[#cbd5e1]">·</span>}
                  {item.text}
                </span>
              ))}
            </div>
          </div>
          {resume.design.showPhoto && p.photoUrl && renderAvatar(76, 'rounded-xl')}
        </header>

        <div className="mt-6 space-y-5">
          {resume.summary && (
            <section className="grid grid-cols-[150px_1fr] gap-4">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                Summary
              </h2>
              <p className="text-[11.5px] leading-[1.55] text-[#334155]">
                {resume.summary}
              </p>
            </section>
          )}

          {resume.objective && (
            <section className="grid grid-cols-[150px_1fr] gap-4">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                Objective
              </h2>
              <p className="text-[11.5px] leading-[1.55] text-[#334155]">
                {resume.objective}
              </p>
            </section>
          )}

          {filledWork.length > 0 && (
            <section className="grid grid-cols-[150px_1fr] gap-4 border-t border-[#f1f5f9] pt-4">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                Experience
              </h2>
              {renderExperienceList(color.primary)}
            </section>
          )}

          {filledProjects.length > 0 && (
            <section className="grid grid-cols-[150px_1fr] gap-4 border-t border-[#f1f5f9] pt-4">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                Projects
              </h2>
              {renderProjectsList(color.primary)}
            </section>
          )}

          {filledEdu.length > 0 && (
            <section className="grid grid-cols-[150px_1fr] gap-4 border-t border-[#f1f5f9] pt-4">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                Education
              </h2>
              {renderEducationList()}
            </section>
          )}

          {(resume.technicalSkills.length > 0 || resume.softSkills.length > 0) && (
            <section className="grid grid-cols-[150px_1fr] gap-4 border-t border-[#f1f5f9] pt-4">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                Skills
              </h2>
              <div className="space-y-1.5 text-[11.5px] text-[#334155]">
                {resume.technicalSkills.length > 0 && (
                  <p>
                    <span className="font-semibold text-[#0f172a]">Technical: </span>
                    {resume.technicalSkills.join(' · ')}
                  </p>
                )}
                {resume.softSkills.length > 0 && (
                  <p>
                    <span className="font-semibold text-[#0f172a]">Soft Skills: </span>
                    {resume.softSkills.join(' · ')}
                  </p>
                )}
              </div>
            </section>
          )}

          {filledCerts.length > 0 && (
            <section className="grid grid-cols-[150px_1fr] gap-4 border-t border-[#f1f5f9] pt-4">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                Certifications
              </h2>
              {renderCertificationsList()}
            </section>
          )}

          {filledLangs.length > 0 && (
            <section className="grid grid-cols-[150px_1fr] gap-4 border-t border-[#f1f5f9] pt-4">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                Languages
              </h2>
              <p className="text-[11.5px] text-[#334155]">
                {filledLangs
                  .map((l) => `${l.language}${l.proficiency ? ` (${l.proficiency})` : ''}`)
                  .join(' · ')}
              </p>
            </section>
          )}

          {filledAchievements.length > 0 && (
            <section className="grid grid-cols-[150px_1fr] gap-4 border-t border-[#f1f5f9] pt-4">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                Achievements
              </h2>
              {renderAchievementsList()}
            </section>
          )}
        </div>
      </div>
    );
  }

  // TEMPLATE 3: CORPORATE EXECUTIVE
  if (templateId === 'corporate-executive') {
    return (
      <div
        id={sheetId}
        style={{ fontFamily: font.cssFamily }}
        className="resume-a4-sheet bg-white text-[#0f172a]"
      >
        <header
          style={{ backgroundColor: color.secondary, color: '#ffffff' }}
          className="px-10 py-8 flex items-center justify-between gap-6"
        >
          <div>
            <h1 className="text-[27px] font-bold tracking-tight">
              {p.fullName || 'Your Full Name'}
            </h1>
            {p.professionalTitle && (
              <p className="mt-1 text-[13.5px] font-medium text-white/85">
                {p.professionalTitle}
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-white/80">
              {contactItems.map((item, idx) => (
                <span key={idx}>{item.text}</span>
              ))}
            </div>
          </div>
          {resume.design.showPhoto && p.photoUrl && renderAvatar(84, 'rounded-lg', 'rgba(255,255,255,0.4)')}
        </header>

        <main className="px-10 py-7 space-y-5">
          {resume.summary && (
            <section>
              <h2
                style={{ color: color.secondary, borderBottomColor: color.border }}
                className="border-b pb-1 text-[12px] font-bold uppercase tracking-wider mb-2"
              >
                Executive Summary
              </h2>
              <p className="text-[11.5px] leading-[1.55] text-[#334155]">
                {resume.summary}
              </p>
            </section>
          )}

          {resume.objective && (
            <section>
              <h2
                style={{ color: color.secondary, borderBottomColor: color.border }}
                className="border-b pb-1 text-[12px] font-bold uppercase tracking-wider mb-2"
              >
                Career Objective
              </h2>
              <p className="text-[11.5px] leading-[1.55] text-[#334155]">
                {resume.objective}
              </p>
            </section>
          )}

          {filledWork.length > 0 && (
            <section>
              <h2
                style={{ color: color.secondary, borderBottomColor: color.border }}
                className="border-b pb-1 text-[12px] font-bold uppercase tracking-wider mb-2.5"
              >
                Professional Experience
              </h2>
              {renderExperienceList(color.primary)}
            </section>
          )}

          {filledProjects.length > 0 && (
            <section>
              <h2
                style={{ color: color.secondary, borderBottomColor: color.border }}
                className="border-b pb-1 text-[12px] font-bold uppercase tracking-wider mb-2.5"
              >
                Key Initiatives & Projects
              </h2>
              {renderProjectsList(color.primary)}
            </section>
          )}

          <div className="grid grid-cols-2 gap-6">
            {filledEdu.length > 0 && (
              <section>
                <h2
                  style={{ color: color.secondary, borderBottomColor: color.border }}
                  className="border-b pb-1 text-[12px] font-bold uppercase tracking-wider mb-2"
                >
                  Education
                </h2>
                {renderEducationList()}
              </section>
            )}

            {(resume.technicalSkills.length > 0 || resume.softSkills.length > 0) && (
              <section>
                <h2
                  style={{ color: color.secondary, borderBottomColor: color.border }}
                  className="border-b pb-1 text-[12px] font-bold uppercase tracking-wider mb-2"
                >
                  Competencies
                </h2>
                <div className="space-y-1.5 text-[11.5px] text-[#334155]">
                  {resume.technicalSkills.length > 0 && (
                    <p>
                      <span className="font-semibold text-[#0f172a]">Technical: </span>
                      {resume.technicalSkills.join(', ')}
                    </p>
                  )}
                  {resume.softSkills.length > 0 && (
                    <p>
                      <span className="font-semibold text-[#0f172a]">Leadership & Soft: </span>
                      {resume.softSkills.join(', ')}
                    </p>
                  )}
                </div>
              </section>
            )}
          </div>

          {filledCerts.length > 0 && (
            <section>
              <h2
                style={{ color: color.secondary, borderBottomColor: color.border }}
                className="border-b pb-1 text-[12px] font-bold uppercase tracking-wider mb-2"
              >
                Certifications
              </h2>
              {renderCertificationsList()}
            </section>
          )}

          <div className="grid grid-cols-2 gap-6">
            {filledAchievements.length > 0 && (
              <section>
                <h2
                  style={{ color: color.secondary, borderBottomColor: color.border }}
                  className="border-b pb-1 text-[12px] font-bold uppercase tracking-wider mb-2"
                >
                  Honors & Awards
                </h2>
                {renderAchievementsList()}
              </section>
            )}

            {filledLangs.length > 0 && (
              <section>
                <h2
                  style={{ color: color.secondary, borderBottomColor: color.border }}
                  className="border-b pb-1 text-[12px] font-bold uppercase tracking-wider mb-2"
                >
                  Languages
                </h2>
                <ul className="space-y-1 text-[11.5px] text-[#334155]">
                  {filledLangs.map((l) => (
                    <li key={l.id}>
                      <span className="font-semibold text-[#0f172a]">{l.language}</span>
                      {l.proficiency ? ` — ${l.proficiency}` : ''}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </main>
      </div>
    );
  }

  // TEMPLATE 4: CREATIVE RESUME
  if (templateId === 'creative-resume') {
    return (
      <div
        id={sheetId}
        style={{ fontFamily: font.cssFamily }}
        className="resume-a4-sheet bg-white p-9 text-[#0f172a]"
      >
        <header
          style={{ backgroundColor: color.tint, borderColor: color.border }}
          className="rounded-2xl border p-6 flex items-center justify-between gap-6"
        >
          <div className="flex items-center gap-5">
            {resume.design.showPhoto && renderAvatar(84, 'rounded-2xl')}
            <div>
              <h1 className="text-[26px] font-extrabold tracking-tight text-[#0f172a]">
                {p.fullName || 'Your Full Name'}
              </h1>
              {p.professionalTitle && (
                <p
                  style={{ color: color.primary }}
                  className="mt-0.5 text-[14px] font-semibold"
                >
                  {p.professionalTitle}
                </p>
              )}
              <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#475569]">
                {contactItems.map((item, idx) => (
                  <span key={idx}>{item.text}</span>
                ))}
              </div>
            </div>
          </div>
        </header>

        <div className="mt-6 grid grid-cols-[1.55fr_1fr] gap-7">
          <div className="space-y-5">
            {resume.summary && (
              <section>
                <h2
                  style={{ color: color.primary }}
                  className="text-[12px] font-bold uppercase tracking-wider mb-1.5"
                >
                  Profile
                </h2>
                <p className="text-[11.5px] leading-[1.55] text-[#334155]">
                  {resume.summary}
                </p>
              </section>
            )}

            {resume.objective && (
              <section>
                <h2
                  style={{ color: color.primary }}
                  className="text-[12px] font-bold uppercase tracking-wider mb-1.5"
                >
                  Career Focus
                </h2>
                <p className="text-[11.5px] leading-[1.55] text-[#334155]">
                  {resume.objective}
                </p>
              </section>
            )}

            {filledWork.length > 0 && (
              <section>
                <h2
                  style={{ color: color.primary }}
                  className="text-[12px] font-bold uppercase tracking-wider mb-2"
                >
                  Work Experience
                </h2>
                {renderExperienceList(color.primary)}
              </section>
            )}

            {filledProjects.length > 0 && (
              <section>
                <h2
                  style={{ color: color.primary }}
                  className="text-[12px] font-bold uppercase tracking-wider mb-2"
                >
                  Featured Projects
                </h2>
                {renderProjectsList(color.primary)}
              </section>
            )}
          </div>

          <div className="space-y-5">
            {resume.technicalSkills.length > 0 && (
              <section
                style={{ backgroundColor: color.tint }}
                className="rounded-xl p-4"
              >
                <h2
                  style={{ color: color.secondary }}
                  className="text-[11.5px] font-bold uppercase tracking-wider mb-2"
                >
                  Technical Toolkit
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {resume.technicalSkills.map((s, idx) => (
                    <span
                      key={idx}
                      className="rounded-md bg-white px-2 py-0.5 text-[10.5px] font-medium text-[#1e293b]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {resume.softSkills.length > 0 && (
              <section>
                <h2
                  style={{ color: color.primary }}
                  className="text-[11.5px] font-bold uppercase tracking-wider mb-1.5"
                >
                  Soft Skills
                </h2>
                <ul className="space-y-1 text-[11.5px] text-[#334155]">
                  {resume.softSkills.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </section>
            )}

            {filledEdu.length > 0 && (
              <section>
                <h2
                  style={{ color: color.primary }}
                  className="text-[11.5px] font-bold uppercase tracking-wider mb-2"
                >
                  Education
                </h2>
                {renderEducationList()}
              </section>
            )}

            {filledCerts.length > 0 && (
              <section>
                <h2
                  style={{ color: color.primary }}
                  className="text-[11.5px] font-bold uppercase tracking-wider mb-1.5"
                >
                  Certifications
                </h2>
                {renderCertificationsList()}
              </section>
            )}

            {filledLangs.length > 0 && (
              <section>
                <h2
                  style={{ color: color.primary }}
                  className="text-[11.5px] font-bold uppercase tracking-wider mb-1.5"
                >
                  Languages
                </h2>
                <ul className="space-y-1 text-[11.5px] text-[#334155]">
                  {filledLangs.map((l) => (
                    <li key={l.id}>
                      <span className="font-semibold text-[#0f172a]">{l.language}</span>
                      {l.proficiency ? ` · ${l.proficiency}` : ''}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {filledAchievements.length > 0 && (
              <section>
                <h2
                  style={{ color: color.primary }}
                  className="text-[11.5px] font-bold uppercase tracking-wider mb-1.5"
                >
                  Awards
                </h2>
                {renderAchievementsList()}
              </section>
            )}
          </div>
        </div>
      </div>
    );
  }

  // TEMPLATE 5: ATS-FRIENDLY RESUME (Strict single-column linear parser-safe format)
  return (
    <div
      id={sheetId}
      style={{ fontFamily: font.cssFamily }}
      className="resume-a4-sheet bg-white px-11 py-9 text-[#0f172a]"
    >
      <header className="text-center border-b-2 border-[#0f172a] pb-3.5">
        <h1 className="text-[24px] font-bold tracking-tight text-[#0f172a]">
          {p.fullName || 'Your Full Name'}
        </h1>
        {p.professionalTitle && (
          <p className="mt-0.5 text-[13px] font-semibold text-[#334155]">
            {p.professionalTitle}
          </p>
        )}
        <p className="mt-2 text-[11px] text-[#334155]">
          {contactItems.map((c) => c.text).join('  |  ')}
        </p>
      </header>

      <div className="mt-4 space-y-4">
        {resume.summary && (
          <section>
            <h2 className="border-b border-[#cbd5e1] pb-0.5 text-[12px] font-bold uppercase tracking-wide text-[#0f172a] mb-1.5">
              Professional Summary
            </h2>
            <p className="text-[11.5px] leading-[1.5] text-[#1e293b]">
              {resume.summary}
            </p>
          </section>
        )}

        {resume.objective && (
          <section>
            <h2 className="border-b border-[#cbd5e1] pb-0.5 text-[12px] font-bold uppercase tracking-wide text-[#0f172a] mb-1.5">
              Career Objective
            </h2>
            <p className="text-[11.5px] leading-[1.5] text-[#1e293b]">
              {resume.objective}
            </p>
          </section>
        )}

        {(resume.technicalSkills.length > 0 || resume.softSkills.length > 0) && (
          <section>
            <h2 className="border-b border-[#cbd5e1] pb-0.5 text-[12px] font-bold uppercase tracking-wide text-[#0f172a] mb-1.5">
              Skills
            </h2>
            <div className="space-y-1 text-[11.5px] text-[#1e293b]">
              {resume.technicalSkills.length > 0 && (
                <p>
                  <span className="font-semibold">Technical Skills: </span>
                  {resume.technicalSkills.join(', ')}
                </p>
              )}
              {resume.softSkills.length > 0 && (
                <p>
                  <span className="font-semibold">Soft Skills: </span>
                  {resume.softSkills.join(', ')}
                </p>
              )}
            </div>
          </section>
        )}

        {filledWork.length > 0 && (
          <section>
            <h2 className="border-b border-[#cbd5e1] pb-0.5 text-[12px] font-bold uppercase tracking-wide text-[#0f172a] mb-2">
              Work Experience
            </h2>
            {renderExperienceList('#0f172a')}
          </section>
        )}

        {filledProjects.length > 0 && (
          <section>
            <h2 className="border-b border-[#cbd5e1] pb-0.5 text-[12px] font-bold uppercase tracking-wide text-[#0f172a] mb-2">
              Projects
            </h2>
            {renderProjectsList('#0f172a')}
          </section>
        )}

        {filledEdu.length > 0 && (
          <section>
            <h2 className="border-b border-[#cbd5e1] pb-0.5 text-[12px] font-bold uppercase tracking-wide text-[#0f172a] mb-1.5">
              Education
            </h2>
            {renderEducationList()}
          </section>
        )}

        {filledCerts.length > 0 && (
          <section>
            <h2 className="border-b border-[#cbd5e1] pb-0.5 text-[12px] font-bold uppercase tracking-wide text-[#0f172a] mb-1.5">
              Certifications
            </h2>
            {renderCertificationsList()}
          </section>
        )}

        {filledAchievements.length > 0 && (
          <section>
            <h2 className="border-b border-[#cbd5e1] pb-0.5 text-[12px] font-bold uppercase tracking-wide text-[#0f172a] mb-1.5">
              Achievements and Awards
            </h2>
            {renderAchievementsList()}
          </section>
        )}

        {filledLangs.length > 0 && (
          <section>
            <h2 className="border-b border-[#cbd5e1] pb-0.5 text-[12px] font-bold uppercase tracking-wide text-[#0f172a] mb-1.5">
              Languages
            </h2>
            <p className="text-[11.5px] text-[#1e293b]">
              {filledLangs
                .map((l) => `${l.language}${l.proficiency ? ` (${l.proficiency})` : ''}`)
                .join(', ')}
            </p>
          </section>
        )}
      </div>
    </div>
  );
};
