import type { ResumeData } from '../types/resume';

export function serializeResumeForPrompt(resume: Partial<ResumeData>): string {
  const personal = resume.personalInfo || ({} as ResumeData['personalInfo']);
  const lines: string[] = [];

  lines.push(`Candidate Name: ${personal.fullName || 'Not provided'}`);
  lines.push(`Target / Professional Title: ${personal.professionalTitle || 'Not provided'}`);
  if (personal.email) lines.push(`Email: ${personal.email}`);
  if (personal.phone) lines.push(`Phone: ${personal.phone}`);
  if (personal.address) lines.push(`Location: ${personal.address}`);
  if (personal.linkedin) lines.push(`LinkedIn: ${personal.linkedin}`);
  if (personal.github) lines.push(`GitHub: ${personal.github}`);
  if (personal.portfolio) lines.push(`Portfolio: ${personal.portfolio}`);

  if (resume.summary?.trim()) {
    lines.push(`\nProfessional Summary:\n${resume.summary.trim()}`);
  }
  if (resume.objective?.trim()) {
    lines.push(`\nCareer Objective:\n${resume.objective.trim()}`);
  }

  if (Array.isArray(resume.workExperience) && resume.workExperience.length > 0) {
    lines.push('\nWork Experience:');
    resume.workExperience.forEach((exp, i) => {
      if (!exp.company && !exp.jobTitle && !exp.responsibilities && !exp.achievements) return;
      lines.push(
        `${i + 1}. ${exp.jobTitle || 'Role'} at ${exp.company || 'Company'} (${exp.duration || 'Duration unspecified'})`
      );
      if (exp.responsibilities) lines.push(`   Responsibilities: ${exp.responsibilities}`);
      if (exp.achievements) lines.push(`   Achievements: ${exp.achievements}`);
    });
  }

  if (Array.isArray(resume.education) && resume.education.length > 0) {
    lines.push('\nEducation:');
    resume.education.forEach((edu, i) => {
      if (!edu.degree && !edu.institution) return;
      lines.push(
        `${i + 1}. ${edu.degree || 'Degree'} — ${edu.institution || 'Institution'} (${edu.graduationYear || 'Year N/A'}${edu.score ? `, Score: ${edu.score}` : ''})`
      );
    });
  }

  if (Array.isArray(resume.technicalSkills) && resume.technicalSkills.length > 0) {
    lines.push(`\nTechnical Skills: ${resume.technicalSkills.join(', ')}`);
  }
  if (Array.isArray(resume.softSkills) && resume.softSkills.length > 0) {
    lines.push(`Soft Skills: ${resume.softSkills.join(', ')}`);
  }

  if (Array.isArray(resume.projects) && resume.projects.length > 0) {
    lines.push('\nProjects:');
    resume.projects.forEach((proj, i) => {
      if (!proj.title && !proj.description) return;
      lines.push(`${i + 1}. ${proj.title || 'Project'} (${proj.technologies || 'Tech N/A'})`);
      if (proj.description) lines.push(`   Description: ${proj.description}`);
      if (proj.contributions) lines.push(`   Key Contributions: ${proj.contributions}`);
    });
  }

  if (Array.isArray(resume.certifications) && resume.certifications.length > 0) {
    lines.push('\nCertifications:');
    resume.certifications.forEach((cert) => {
      if (!cert.name) return;
      lines.push(`- ${cert.name} (${cert.issuer || 'Issuer N/A'}, ${cert.year || 'N/A'})`);
    });
  }

  if (Array.isArray(resume.languages) && resume.languages.length > 0) {
    lines.push(
      `\nLanguages: ${resume.languages
        .filter((l) => l.language)
        .map((l) => `${l.language}${l.proficiency ? ` (${l.proficiency})` : ''}`)
        .join(', ')}`
    );
  }

  if (Array.isArray(resume.achievements) && resume.achievements.length > 0) {
    lines.push('\nAchievements & Awards:');
    resume.achievements.forEach((ach) => {
      if (!ach.title) return;
      lines.push(`- ${ach.title} (${ach.issuer || ''}${ach.year ? `, ${ach.year}` : ''}): ${ach.description || ''}`);
    });
  }

  return lines.join('\n').slice(0, 14000);
}
