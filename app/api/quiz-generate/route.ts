import { NextRequest, NextResponse } from 'next/server';
import { ThinkingLevel, Type } from '@google/genai';
import { getGeminiClient } from '@/lib/gemini';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      courseCode,
      courseTitle,
      topic,
      questionCount = 5,
    }: {
      courseCode?: string;
      courseTitle?: string;
      topic?: string;
      questionCount?: number;
    } = body;

    if (!topic || typeof topic !== 'string' || !topic.trim()) {
      return NextResponse.json(
        { error: 'A topic is required to generate a quiz.' },
        { status: 400 }
      );
    }

    const clampedCount = Math.min(Math.max(Number(questionCount) || 5, 3), 8);
    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Generate a rigorous ${clampedCount}-question multiple-choice quiz for graduate course ${
        courseCode || 'CS 229'
      } (${courseTitle || 'Computer Science'}) focused on: "${topic.trim()}". Each question must have 4 options, 1 correct option index (0-3), and a concise 1-2 sentence explanation.`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: 'Concise quiz title.',
            },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  prompt: {
                    type: Type.STRING,
                    description: 'Clear technical question text.',
                  },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Exactly four distinct answer options.',
                  },
                  correctIndex: {
                    type: Type.INTEGER,
                    description: 'Zero-based index (0 to 3) of the correct option.',
                  },
                  explanation: {
                    type: Type.STRING,
                    description: 'Concise conceptual explanation of the correct answer.',
                  },
                },
                required: ['prompt', 'options', 'correctIndex', 'explanation'],
              },
            },
          },
          required: ['title', 'questions'],
        },
      },
    });

    const raw = (response.text ?? '{}').trim();
    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed.questions) || parsed.questions.length === 0) {
      return NextResponse.json(
        { error: 'Quiz generator returned an empty question set.' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      title: parsed.title || `${topic.trim()} Practice Quiz`,
      questions: parsed.questions,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Failed to generate targeted quiz.';
    const status = message.includes('GEMINI_API_KEY') ? 500 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
