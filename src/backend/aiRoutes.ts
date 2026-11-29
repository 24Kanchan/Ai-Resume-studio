import { Router, Request, Response } from 'express';
import { Type } from '@google/genai';
import {
  GEMINI_MODEL,
  extractApiError,
  getGeminiClient,
  isGeminiConfigured,
  withRetry,
} from './geminiClient';
import { serializeResumeForPrompt } from './resumePrompts';
import type { ResumeData } from '../types/resume';

export const aiRoutes = Router();

aiRoutes.get('/status', (_req: Request, res: Response) => {
  res.json({
    configured: isGeminiConfigured(),
    model: GEMINI_MODEL,
  });
});

// A. AI Professional Summary Generator
aiRoutes.post('/summary', async (req: Request, res: Response) => {
  try {
    const { resume, experienceLevel, targetRole, tone } = req.body as {
      resume?: Partial<ResumeData>;
      experienceLevel?: 'fresher' | 'experienced';
      targetRole?: string;
      tone?: string;
    };

    if (!resume || typeof resume !== 'object') {
      res.status(400).json({ error: 'Resume details are required.', code: 'INVALID_INPUT' });
      return;
    }

    const ai = getGeminiClient();
    const context = serializeResumeForPrompt(resume);
    const levelLabel = experienceLevel === 'fresher' ? 'Fresher / Entry-Level' : 'Experienced Professional';

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Candidate Profile:\n${context}\n\nCandidate Level: ${levelLabel}\nTarget Role: ${(targetRole || resume.personalInfo?.professionalTitle || 'Target Professional Role').slice(0, 120)}\nPreferred Tone: ${(tone || 'Crisp, executive, impact-driven').slice(0, 80)}`,
        config: {
          systemInstruction:
            'You are an expert executive resume writer. Write a concise 3-4 sentence professional summary grounded strictly in the provided candidate profile. Do not invent employers, degrees, certifications, years of experience, or metrics not present in the input. Return plain text only without markdown headers or bullet points.',
        },
      })
    );

    const text = (response.text || '').trim();
    if (!text) {
      throw new Error('AI returned an empty summary.');
    }

    res.json({ summary: text });
  } catch (error) {
    const { status, message, code } = extractApiError(error);
    res.status(status).json({ error: message, code });
  }
});

// B. AI Career Objective Generator
aiRoutes.post('/objective', async (req: Request, res: Response) => {
  try {
    const { resume, targetRole } = req.body as {
      resume?: Partial<ResumeData>;
      targetRole?: string;
    };

    if (!resume || typeof resume !== 'object') {
      res.status(400).json({ error: 'Resume details are required.', code: 'INVALID_INPUT' });
      return;
    }

    const ai = getGeminiClient();
    const context = serializeResumeForPrompt(resume);

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Candidate Details:\n${context}\n\nTarget Job Role: ${(targetRole || resume.personalInfo?.professionalTitle || 'Professional Role').slice(0, 120)}`,
        config: {
          systemInstruction:
            'You are a career coach writing a personalized 2-3 sentence Career Objective based strictly on the candidate education, skills, and target job role. Avoid cliches and do not fabricate credentials. Return plain text only.',
        },
      })
    );

    const text = (response.text || '').trim();
    if (!text) {
      throw new Error('AI returned an empty career objective.');
    }

    res.json({ objective: text });
  } catch (error) {
    const { status, message, code } = extractApiError(error);
    res.status(status).json({ error: message, code });
  }
});

// C. AI Bullet Point Improver
aiRoutes.post('/improve-bullets', async (req: Request, res: Response) => {
  try {
    const { roleTitle, company, responsibilities, achievements } = req.body as {
      roleTitle?: string;
      company?: string;
      responsibilities?: string;
      achievements?: string;
    };

    const rawText = `${responsibilities || ''}\n${achievements || ''}`.trim();
    if (!rawText) {
      res.status(400).json({
        error: 'Please enter responsibilities or achievements before improving bullet points.',
        code: 'INVALID_INPUT',
      });
      return;
    }

    const ai = getGeminiClient();
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Role: ${(roleTitle || 'Professional').slice(0, 120)}\nCompany/Context: ${(company || 'Organization').slice(0, 120)}\nOriginal Responsibilities:\n${(responsibilities || 'None').slice(0, 2500)}\nOriginal Achievements:\n${(achievements || 'None').slice(0, 2500)}`,
        config: {
          systemInstruction:
            'Transform the provided experience text into strong, resume-ready bullet points starting with clear action verbs. Highlight measurable outcomes ONLY when numbers/metrics exist in the user input; NEVER invent fake metrics, tools, employers, or achievements. Return structured JSON with improvedResponsibilities (3-4 concise bullet lines joined or array) and improvedAchievements (1-3 concise achievement bullets).',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              responsibilityBullets: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 to 4 strong resume bullet points for responsibilities.',
              },
              achievementBullets: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '1 to 3 strong resume bullet points for achievements.',
              },
            },
            required: ['responsibilityBullets', 'achievementBullets'],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text || '{}').trim());
    res.json({
      responsibilityBullets: Array.isArray(parsed.responsibilityBullets)
        ? parsed.responsibilityBullets
        : [],
      achievementBullets: Array.isArray(parsed.achievementBullets)
        ? parsed.achievementBullets
        : [],
    });
  } catch (error) {
    const { status, message, code } = extractApiError(error);
    res.status(status).json({ error: message, code });
  }
});

// D. AI Skills Recommendation
aiRoutes.post('/recommend-skills', async (req: Request, res: Response) => {
  try {
    const { jobRole, existingTechnicalSkills, existingSoftSkills } = req.body as {
      jobRole?: string;
      existingTechnicalSkills?: string[];
      existingSoftSkills?: string[];
    };

    if (!jobRole || !jobRole.trim()) {
      res.status(400).json({
        error: 'Please enter a target job role or professional title to get skill recommendations.',
        code: 'INVALID_INPUT',
      });
      return;
    }

    const ai = getGeminiClient();
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Target Job Role: ${jobRole.trim().slice(0, 120)}\nAlready Listed Technical Skills: ${(existingTechnicalSkills || []).join(', ') || 'None'}\nAlready Listed Soft Skills: ${(existingSoftSkills || []).join(', ') || 'None'}`,
        config: {
          systemInstruction:
            'Recommend highly relevant, industry-standard technical skills and soft skills for the target job role. Exclude skills already listed by the user. Keep names concise (1-3 words each).',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              technicalSkills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '8 to 10 relevant technical skills not already listed.',
              },
              softSkills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '5 to 6 relevant soft skills not already listed.',
              },
            },
            required: ['technicalSkills', 'softSkills'],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text || '{}').trim());
    res.json({
      technicalSkills: Array.isArray(parsed.technicalSkills) ? parsed.technicalSkills : [],
      softSkills: Array.isArray(parsed.softSkills) ? parsed.softSkills : [],
    });
  } catch (error) {
    const { status, message, code } = extractApiError(error);
    res.status(status).json({ error: message, code });
  }
});

// E. AI Resume Analyzer
aiRoutes.post('/analyze-resume', async (req: Request, res: Response) => {
  try {
    const { resume } = req.body as { resume?: Partial<ResumeData> };
    if (!resume || typeof resume !== 'object') {
      res.status(400).json({ error: 'Resume data is required.', code: 'INVALID_INPUT' });
      return;
    }

    const ai = getGeminiClient();
    const context = serializeResumeForPrompt(resume);

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Analyze this resume thoroughly:\n\n${context}`,
        config: {
          systemInstruction:
            'You are a senior technical recruiter and resume editor. Analyze the candidate resume objectively. Identify genuinely missing information, grammar/clarity or formatting issues, strong points, and concrete actionable improvements. Base every observation strictly on the provided text.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallImpression: {
                type: Type.STRING,
                description: '2-3 sentence executive assessment of the resume.',
              },
              missingInformation: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Missing fields, dates, links, or critical details.',
              },
              grammarAndFormattingIssues: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Grammar, phrasing, consistency, or structural issues found.',
              },
              actionableImprovements: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Concrete next steps the candidate can apply immediately.',
              },
              strongPoints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'What is working well in the current resume.',
              },
            },
            required: [
              'overallImpression',
              'missingInformation',
              'grammarAndFormattingIssues',
              'actionableImprovements',
              'strongPoints',
            ],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text || '{}').trim());
    res.json(parsed);
  } catch (error) {
    const { status, message, code } = extractApiError(error);
    res.status(status).json({ error: message, code });
  }
});

// F. ATS Compatibility Checker
aiRoutes.post('/ats-check', async (req: Request, res: Response) => {
  try {
    const { resume, jobDescription } = req.body as {
      resume?: Partial<ResumeData>;
      jobDescription?: string;
    };

    if (!resume || !jobDescription || !jobDescription.trim()) {
      res.status(400).json({
        error: 'Both resume content and a target job description are required for ATS analysis.',
        code: 'INVALID_INPUT',
      });
      return;
    }

    const ai = getGeminiClient();
    const context = serializeResumeForPrompt(resume);

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `RESUME:\n${context}\n\nJOB DESCRIPTION:\n${jobDescription.trim().slice(0, 8000)}`,
        config: {
          systemInstruction:
            'Evaluate ATS compatibility between the provided resume and job description. Compute an honest estimated integer score from 0 to 100 based on keyword alignment, role relevance, and section completeness. List matchedKeywords, missingKeywords, concrete suggestions, and include a clear disclaimer stating this score is an estimate and not a guarantee of passing any employer ATS.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: {
                type: Type.INTEGER,
                description: 'Estimated ATS compatibility score from 0 to 100.',
              },
              summary: {
                type: Type.STRING,
                description: 'Brief explanation of the estimated score.',
              },
              matchedKeywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              missingKeywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              suggestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              disclaimer: {
                type: Type.STRING,
                description:
                  'Statement clarifying that the score is an estimate and does not guarantee passing an employer ATS.',
              },
            },
            required: [
              'score',
              'summary',
              'matchedKeywords',
              'missingKeywords',
              'suggestions',
              'disclaimer',
            ],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text || '{}').trim());
    const clampedScore = Math.max(0, Math.min(100, Number(parsed.score) || 0));
    res.json({
      ...parsed,
      score: clampedScore,
      disclaimer:
        parsed.disclaimer ||
        'Note: This ATS score is an AI-generated estimate based on keyword and structure alignment, not a guarantee of passing a specific employer’s Applicant Tracking System.',
    });
  } catch (error) {
    const { status, message, code } = extractApiError(error);
    res.status(status).json({ error: message, code });
  }
});

// G. AI Job Description Matcher
aiRoutes.post('/job-match', async (req: Request, res: Response) => {
  try {
    const { resume, jobDescription } = req.body as {
      resume?: Partial<ResumeData>;
      jobDescription?: string;
    };

    if (!resume || !jobDescription || !jobDescription.trim()) {
      res.status(400).json({
        error: 'Please provide a job description to compare against your resume.',
        code: 'INVALID_INPUT',
      });
      return;
    }

    const ai = getGeminiClient();
    const context = serializeResumeForPrompt(resume);

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `RESUME:\n${context}\n\nTARGET JOB DESCRIPTION:\n${jobDescription.trim().slice(0, 8000)}`,
        config: {
          systemInstruction:
            'Compare the resume with the target job description. Identify matching skills/qualifications explicitly present in the resume, missing skills/requirements from the job description, a short fitSummary, and personalized recommendations to close gaps honestly.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              fitSummary: {
                type: Type.STRING,
              },
              matchingSkills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              missingSkills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              recommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['fitSummary', 'matchingSkills', 'missingSkills', 'recommendations'],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text || '{}').trim());
    res.json(parsed);
  } catch (error) {
    const { status, message, code } = extractApiError(error);
    res.status(status).json({ error: message, code });
  }
});

// H. AI Cover Letter Generator
aiRoutes.post('/cover-letter', async (req: Request, res: Response) => {
  try {
    const { resume, jobDescription, companyName, hiringManager, tone } = req.body as {
      resume?: Partial<ResumeData>;
      jobDescription?: string;
      companyName?: string;
      hiringManager?: string;
      tone?: string;
    };

    if (!resume || !jobDescription || !jobDescription.trim()) {
      res.status(400).json({
        error: 'Please provide a target job description to generate a tailored cover letter.',
        code: 'INVALID_INPUT',
      });
      return;
    }

    const ai = getGeminiClient();
    const context = serializeResumeForPrompt(resume);

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `CANDIDATE RESUME:\n${context}\n\nTARGET COMPANY: ${(companyName || 'the hiring company').slice(0, 120)}\nHIRING MANAGER: ${(hiringManager || 'Hiring Manager').slice(0, 120)}\nTONE: ${(tone || 'Confident, sincere, and professional').slice(0, 80)}\n\nJOB DESCRIPTION:\n${jobDescription.trim().slice(0, 8000)}`,
        config: {
          systemInstruction:
            'Write a polished, ready-to-send 3-4 paragraph professional cover letter tailored to the job description using ONLY factual skills, projects, and experiences from the candidate resume. Include a crisp salutation and professional sign-off with the candidate name. Do not invent achievements or dates. Return plain text only.',
        },
      })
    );

    const text = (response.text || '').trim();
    if (!text) {
      throw new Error('AI returned an empty cover letter.');
    }

    res.json({ coverLetter: text });
  } catch (error) {
    const { status, message, code } = extractApiError(error);
    res.status(status).json({ error: message, code });
  }
});
