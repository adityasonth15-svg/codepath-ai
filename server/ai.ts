import { GoogleGenAI, Type } from '@google/genai';

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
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

const MODEL_FALLBACKS = ['gemini-3.5-flash-lite', 'gemini-helium'] as const;
const PER_MODEL_TIMEOUT_MS = 20_000;

function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1].trim() : trimmed;
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`${label} timed out after ${Math.round(ms / 1000)}s.`));
    }, ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

async function generateContentWithFallback(
  ai: GoogleGenAI,
  params: Omit<Parameters<GoogleGenAI['models']['generateContent']>[0], 'model'>
) {
  let lastError: unknown = null;

  for (const model of MODEL_FALLBACKS) {
    try {
      const response = await withTimeout(
        ai.models.generateContent({
          ...params,
          model,
        }),
        PER_MODEL_TIMEOUT_MS,
        `Model ${model}`
      );
      if (response.text?.trim()) {
        return response;
      }
      lastError = new Error(`Model ${model} returned an empty response.`);
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`AI call with ${model} failed, trying fallback:`, msg);
    }
  }

  const finalMsg =
    lastError instanceof Error ? lastError.message : 'Unable to reach Gemini AI service.';
  throw new Error(finalMsg);
}

export interface TutorRequestPayload {
  message: string;
  history?: { role: 'user' | 'assistant'; content: string }[];
  codeContext?: string;
  errorContext?: string;
  topicContext?: string;
}

export async function askPythonTutor(payload: TutorRequestPayload): Promise<string> {
  const ai = createGeminiClient();
  if (!ai) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.'
    );
  }

  const systemInstruction = [
    'You are CodePath AI Tutor, a clear, encouraging, senior Python 3 instructor for computer science students.',
    'Explain Python concepts concisely with beginner-friendly intuition, bullet points, and runnable Python 3 code blocks fenced with ```python.',
    'Keep explanations structured, practical, and easy to read. Avoid overly verbose walls of text.',
    'When student code or an error is attached, identify the exact line or bug first, give a brief conceptual hint, and then show clean corrected Python 3 code.',
  ].join(' ');

  const historyLines = (payload.history ?? []).slice(-6).map((m) => {
    const label = m.role === 'user' ? 'Student' : 'Tutor';
    return `${label}: ${m.content.slice(0, 1200)}`;
  });

  const parts: string[] = [];
  if (historyLines.length > 0) {
    parts.push('Recent conversation:\n' + historyLines.join('\n\n'));
  }
  if (payload.topicContext) {
    parts.push(`Current lesson topic: ${payload.topicContext}`);
  }
  if (payload.codeContext) {
    parts.push(`Student's Python code:\n\`\`\`python\n${payload.codeContext.slice(0, 4000)}\n\`\`\``);
  }
  if (payload.errorContext) {
    parts.push(`Error traceback:\n\`\`\`\n${payload.errorContext.slice(0, 2000)}\n\`\`\``);
  }
  parts.push(`Student question:\n${payload.message.slice(0, 2000)}`);

  const response = await generateContentWithFallback(ai, {
    contents: parts.join('\n\n'),
    config: {
      systemInstruction,
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error('The AI tutor returned an empty response. Please try asking again.');
  }
  return text;
}

export interface DebugRequestPayload {
  code: string;
  errorText: string;
}

export interface DebugResponsePayload {
  errorType: string;
  rootCause: string;
  beginnerHint: string;
  lineByLine: string[];
  fixedCode: string;
}

export async function debugPythonError(
  payload: DebugRequestPayload
): Promise<DebugResponsePayload> {
  const ai = createGeminiClient();
  if (!ai) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.'
    );
  }

  const prompt = [
    'Analyze the following broken Python 3 code and traceback for a student.',
    `Broken Code:\n\`\`\`python\n${payload.code.slice(0, 5000)}\n\`\`\``,
    `Error / Traceback:\n\`\`\`\n${payload.errorText.slice(0, 2500)}\n\`\`\``,
    'Return a clear root-cause explanation, a helpful beginner hint before revealing the fix, a concise line-by-line breakdown of what went wrong, and clean corrected runnable Python 3 code.',
  ].join('\n\n');

  const response = await generateContentWithFallback(ai, {
    contents: prompt,
    config: {
      systemInstruction:
        'You are a patient Python 3 debugging mentor. Always return strictly valid JSON matching the requested schema, with clean runnable Python 3 in fixedCode (no markdown fences inside fixedCode).',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          errorType: {
            type: Type.STRING,
            description: 'Short Python exception or bug classification (e.g. IndexError, IndentationError, TypeError).',
          },
          rootCause: {
            type: Type.STRING,
            description: 'Clear 2-3 sentence explanation of why the error happened.',
          },
          beginnerHint: {
            type: Type.STRING,
            description: 'A gentle conceptual hint that helps a beginner spot the issue themselves.',
          },
          lineByLine: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '2 to 5 short bullet explanations referencing the relevant lines.',
          },
          fixedCode: {
            type: Type.STRING,
            description: 'Complete, runnable corrected Python 3 code without markdown triple backticks.',
          },
        },
        required: ['errorType', 'rootCause', 'beginnerHint', 'lineByLine', 'fixedCode'],
      },
    },
  });

  const raw = response.text?.trim();
  if (!raw) {
    throw new Error('The AI debugger returned an empty response. Please try again.');
  }
  return JSON.parse(stripJsonFences(raw)) as DebugResponsePayload;
}

export interface CodeReviewRequestPayload {
  problemTitle: string;
  problemDescription: string;
  code: string;
  passedCases: number;
  totalCases: number;
  failedSummary?: string;
}

export interface CodeReviewResponsePayload {
  verdict: string;
  correctness: string;
  timeComplexity: string;
  spaceComplexity: string;
  edgeCasesMissed: string[];
  pythonicImprovements: string[];
  improvedCode: string;
}

export async function reviewSubmittedCode(
  payload: CodeReviewRequestPayload
): Promise<CodeReviewResponsePayload> {
  const ai = createGeminiClient();
  if (!ai) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.'
    );
  }

  const prompt = [
    `Problem: ${payload.problemTitle.slice(0, 200)}`,
    `Specification:\n${payload.problemDescription.slice(0, 1200)}`,
    `Test Results: ${payload.passedCases}/${payload.totalCases} test cases passed.`,
    payload.failedSummary ? `Failed Cases Summary:\n${payload.failedSummary.slice(0, 1200)}` : '',
    `Student Submitted Python 3 Code:\n\`\`\`python\n${payload.code.slice(0, 5000)}\n\`\`\``,
    'Provide a constructive, concise Python engineering review covering correctness, Big-O time & space complexity, any missed edge cases, and cleaner Pythonic improvements.',
  ]
    .filter(Boolean)
    .join('\n\n');

  const response = await generateContentWithFallback(ai, {
    contents: prompt,
    config: {
      systemInstruction:
        'You are a senior Python technical interviewer reviewing a student’s timed coding assessment solution. Return strictly valid JSON matching the schema. Do not include markdown code fences inside improvedCode.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          verdict: {
            type: Type.STRING,
            description: 'Short 2–5 word assessment verdict (e.g. "Optimal & Clean", "Correct — Can Be Cleaner", "Edge Cases Missed").',
          },
          correctness: {
            type: Type.STRING,
            description: '2–3 sentence summary evaluating correctness and logic.',
          },
          timeComplexity: {
            type: Type.STRING,
            description: 'Big-O time complexity with a brief 1-sentence reason.',
          },
          spaceComplexity: {
            type: Type.STRING,
            description: 'Big-O auxiliary space complexity with a brief 1-sentence reason.',
          },
          edgeCasesMissed: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '0–4 concrete edge cases missed or worth double-checking.',
          },
          pythonicImprovements: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '2–4 actionable tips for cleaner, more idiomatic Python 3.',
          },
          improvedCode: {
            type: Type.STRING,
            description: 'Clean, idiomatic Python 3 reference implementation matching the exact function signature (no markdown backticks).',
          },
        },
        required: [
          'verdict',
          'correctness',
          'timeComplexity',
          'spaceComplexity',
          'edgeCasesMissed',
          'pythonicImprovements',
          'improvedCode',
        ],
      },
    },
  });

  const raw = response.text?.trim();
  if (!raw) {
    throw new Error('The AI code reviewer returned an empty response. Please try again.');
  }
  return JSON.parse(stripJsonFences(raw)) as CodeReviewResponsePayload;
}
