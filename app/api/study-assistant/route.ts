import { NextRequest, NextResponse } from 'next/server';
import { ThinkingLevel } from '@google/genai';
import { getGeminiClient } from '@/lib/gemini';

interface HistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      question,
      courseCode,
      courseTitle,
      documentTitle,
      pageNumber,
      pageContent,
      history = [],
    }: {
      question?: string;
      courseCode?: string;
      courseTitle?: string;
      documentTitle?: string;
      pageNumber?: number;
      pageContent?: string;
      history?: HistoryMessage[];
    } = body;

    if (!question || typeof question !== 'string' || !question.trim()) {
      return NextResponse.json(
        { error: 'Please enter a study question.' },
        { status: 400 }
      );
    }

    const ai = getGeminiClient();

    const conversationContext = (history || [])
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'Student' : 'Athenia'}: ${m.content}`)
      .join('\n\n');

    const prompt = [
      `Active Course: ${courseCode || 'General'} — ${courseTitle || 'Graduate Study'}`,
      `Active Document: ${documentTitle || 'Course Notes'} (Page ${pageNumber || 1})`,
      pageContent ? `Current Page Excerpt:\n"""\n${pageContent}\n"""` : '',
      conversationContext ? `Recent Discussion:\n${conversationContext}` : '',
      `Student Question: ${question.trim()}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          'You are Athenia, a rigorous academic study tutor for an M.Sc. Computer Science student. ' +
          'Answer clearly, concisely, and accurately using the provided lecture excerpt when relevant. ' +
          'Use clean Markdown formatting with crisp mathematical notation (Unicode/LaTeX-readable text), short bullet points for derivations, and end with one targeted self-check question when helpful. Avoid fluff or emojis.',
      },
    });

    const answer = response.text?.trim();
    if (!answer) {
      return NextResponse.json(
        { error: 'No response generated. Please try rephrasing your question.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ answer });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Failed to reach study assistant.';
    const status = message.includes('GEMINI_API_KEY') ? 500 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
