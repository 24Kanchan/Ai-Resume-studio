import { GoogleGenAI } from '@google/genai';

export const GEMINI_MODEL = 'gemini-4-hydrogen';

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim() !== '' && key !== 'MY_GEMINI_API_KEY');
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets or your .env file.'
    ) as Error & { statusCode?: number; code?: string };
    err.statusCode = 503;
    err.code = 'MISSING_API_KEY';
    throw err;
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export function extractApiError(error: unknown): {
  status: number;
  message: string;
  code: string;
} {
  if (error && typeof error === 'object') {
    const errObj = error as {
      statusCode?: number;
      status?: number;
      code?: string;
      message?: string;
    };

    if (errObj.code === 'MISSING_API_KEY') {
      return {
        status: 503,
        code: 'MISSING_API_KEY',
        message:
          errObj.message ||
          'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets or .env.',
      };
    }

    const msg = errObj.message || 'Failed to generate AI response.';
    const lower = msg.toLowerCase();

    if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || errObj.status === 403) {
      return {
        status: 403,
        code: 'API_KEY_ERROR',
        message:
          'The configured Gemini API key was rejected or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
      };
    }

    if (lower.includes('resource_exhausted') || errObj.status === 429) {
      return {
        status: 429,
        code: 'RATE_LIMITED',
        message:
          'Gemini API rate limit or quota reached. Please wait a moment and try again, or check your billing quota in Settings > Secrets.',
      };
    }

    if (errObj.statusCode && errObj.statusCode >= 400 && errObj.statusCode < 500) {
      return {
        status: errObj.statusCode,
        code: errObj.code || 'BAD_REQUEST',
        message: msg,
      };
    }

    return {
      status: errObj.status && errObj.status >= 400 ? errObj.status : 500,
      code: errObj.code || 'AI_ERROR',
      message: msg,
    };
  }

  return {
    status: 500,
    code: 'AI_ERROR',
    message: 'An unexpected error occurred while calling Gemini AI.',
  };
}

export async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const errObj = error as { status?: number; statusCode?: number; code?: string };
      if (
        errObj?.code === 'MISSING_API_KEY' ||
        errObj?.status === 400 ||
        errObj?.status === 403 ||
        attempt === maxAttempts
      ) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
    }
  }
  throw lastError;
}
