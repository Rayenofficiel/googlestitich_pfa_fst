'use client';

import React, { useMemo, useRef, useState } from 'react';
import Markdown from 'react-markdown';
import {
  AlertCircle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileText,
  Loader2,
  Send,
  Sparkles,
} from 'lucide-react';
import type { ChatMessage, Course, StudyDocument } from '@/lib/athenia-data';

interface StudyWorkspaceViewProps {
  courses: Course[];
  documents: StudyDocument[];
  activeDocId: string;
  activePageNumber: number;
  chatHistoryByDoc: Record<string, ChatMessage[]>;
  onSelectDocument: (docId: string, page?: number) => void;
  onChangePage: (docId: string, page: number) => void;
  onAppendMessages: (docId: string, newMessages: ChatMessage[]) => void;
  onCreateTargetedQuiz: (courseId: string, topic: string) => void;
}

export default function StudyWorkspaceView({
  courses,
  documents,
  activeDocId,
  activePageNumber,
  chatHistoryByDoc,
  onSelectDocument,
  onChangePage,
  onAppendMessages,
  onCreateTargetedQuiz,
}: StudyWorkspaceViewProps) {
  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const activeDoc = useMemo(
    () => documents.find((d) => d.id === activeDocId) || documents[0],
    [documents, activeDocId]
  );

  const activeCourse = useMemo(
    () => courses.find((c) => c.id === activeDoc?.courseId),
    [courses, activeDoc]
  );

  const availablePages = useMemo(
    () => activeDoc?.pages ?? [],
    [activeDoc]
  );
  const currentPageIndex = useMemo(() => {
    const exactIdx = availablePages.findIndex(
      (p) => p.pageNumber === activePageNumber
    );
    return exactIdx >= 0 ? exactIdx : 0;
  }, [availablePages, activePageNumber]);

  const currentPageObj = availablePages[currentPageIndex] || availablePages[0];
  const messages = chatHistoryByDoc[activeDoc?.id || ''] || [];

  const sendQuestion = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || !activeDoc || isLoading) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: 'Just now',
    };
    onAppendMessages(activeDoc.id, [userMsg]);
    setQuestion('');
    setIsLoading(true);

    try {
      const pageContext = currentPageObj
        ? [
            currentPageObj.heading,
            ...currentPageObj.body,
            currentPageObj.formula ? `Formula: ${currentPageObj.formula}` : '',
            `Takeaway: ${currentPageObj.keyTakeaway}`,
          ]
            .filter(Boolean)
            .join('\n\n')
        : '';

      const res = await fetch('/api/study-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          courseCode: activeDoc.courseCode,
          courseTitle: activeCourse?.title || activeDoc.courseCode,
          documentTitle: activeDoc.title,
          pageNumber: currentPageObj?.pageNumber || activePageNumber,
          pageContent: pageContext,
          history: [...messages, userMsg].map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.answer) {
        throw new Error(
          data.error || 'Unable to generate a response from Athenia.'
        );
      }

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: data.answer,
        timestamp: 'Just now',
      };
      onAppendMessages(activeDoc.id, [assistantMsg]);
      setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unexpected assistant error.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (!activeDoc) {
    return (
      <div className="bg-surface-primary border border-border-default rounded-lg p-12 text-center">
        <p className="text-[14px] text-text-secondary">
          Upload or select a course PDF to begin studying.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Workspace Toolbar */}
      <div className="bg-surface-primary border border-border-default rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded bg-selected-bg border border-golden-border flex items-center justify-center shrink-0 text-text-primary">
            <FileText className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <select
              aria-label="Select document"
              value={activeDoc.id}
              onChange={(e) => onSelectDocument(e.target.value)}
              className="font-title text-[14px] font-semibold text-text-primary bg-transparent border-0 p-0 pr-6 focus:outline-none focus:ring-0 max-w-full truncate cursor-pointer"
            >
              {documents.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  [{doc.courseCode}] {doc.title}
                </option>
              ))}
            </select>
            <p className="font-mono text-[11px] text-text-secondary truncate">
              {activeDoc.filename} · {activeDoc.status}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={currentPageIndex <= 0}
            onClick={() => {
              const prev = availablePages[currentPageIndex - 1];
              if (prev) onChangePage(activeDoc.id, prev.pageNumber);
            }}
            className="inline-flex items-center justify-center w-8 h-8 rounded border border-border-default text-text-primary hover:bg-surface-secondary disabled:opacity-40 disabled:pointer-events-none"
            aria-label="Previous section"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-mono text-[12px] text-text-secondary tabular-nums px-2 whitespace-nowrap">
            Page {currentPageObj?.pageNumber || 1} of {activeDoc.totalPages}
          </span>
          <button
            type="button"
            disabled={currentPageIndex >= availablePages.length - 1}
            onClick={() => {
              const next = availablePages[currentPageIndex + 1];
              if (next) onChangePage(activeDoc.id, next.pageNumber);
            }}
            className="inline-flex items-center justify-center w-8 h-8 rounded border border-border-default text-text-primary hover:bg-surface-secondary disabled:opacity-40 disabled:pointer-events-none"
            aria-label="Next section"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              onCreateTargetedQuiz(
                activeDoc.courseId,
                currentPageObj?.heading || activeDoc.title
              )
            }
            className="ml-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary text-on-primary hover:bg-graphite text-[12px] font-label font-medium whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Quiz This Page</span>
          </button>
        </div>
      </div>

      {/* Split Pane: Document Reader (Left) + AI Study Tutor (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Document Reader */}
        <section className="lg:col-span-7 bg-surface-primary border border-border-default rounded-lg p-6 flex flex-col justify-between gap-6">
          {currentPageObj ? (
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                <span className="font-mono text-[12px] font-medium text-text-secondary">
                  {activeDoc.courseCode} · Indexed Section
                </span>
                <div className="flex items-center gap-1.5">
                  {availablePages.map((pg) => (
                    <button
                      key={pg.pageNumber}
                      type="button"
                      onClick={() => onChangePage(activeDoc.id, pg.pageNumber)}
                      className={`px-2 py-0.5 rounded font-mono text-[11px] transition-colors ${
                        pg.pageNumber === currentPageObj.pageNumber
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-secondary text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      p.{pg.pageNumber}
                    </button>
                  ))}
                </div>
              </div>

              <h2 className="font-headline text-[20px] leading-[28px] font-semibold text-text-primary">
                {currentPageObj.heading}
              </h2>

              <div className="flex flex-col gap-4">
                {currentPageObj.body.map((para, i) => (
                  <p
                    key={i}
                    className="font-body text-[14px] leading-[24px] text-text-primary"
                  >
                    {para}
                  </p>
                ))}
              </div>

              {currentPageObj.formula && (
                <div className="p-4 rounded bg-surface-secondary border border-border-default overflow-x-auto">
                  <p className="font-label text-[11px] font-medium text-text-secondary mb-1.5">
                    Key Mathematical Relation
                  </p>
                  <code className="font-mono text-[13px] text-text-primary">
                    {currentPageObj.formula}
                  </code>
                </div>
              )}

              <div className="p-4 rounded bg-selected-bg border border-golden-border">
                <p className="font-label text-[12px] font-semibold text-text-primary">
                  Key Takeaway
                </p>
                <p className="font-body text-[13px] leading-[20px] text-text-secondary mt-1">
                  {currentPageObj.keyTakeaway}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-[14px] text-text-secondary">
              No extracted text sections available for this page.
            </p>
          )}

          {/* Quick Study Prompts */}
          <div className="pt-4 border-t border-border-subtle flex flex-wrap items-center gap-2">
            <span className="font-label text-[12px] text-text-secondary mr-1">
              Quick actions:
            </span>
            <button
              type="button"
              onClick={() =>
                sendQuestion(
                  `Summarize the core intuition of "${currentPageObj?.heading}" in 3 bullet points.`
                )
              }
              className="px-3 py-1.5 rounded border border-border-default bg-surface hover:bg-surface-secondary text-[12px] font-label font-medium text-text-primary transition-colors"
            >
              Summarize page
            </button>
            <button
              type="button"
              onClick={() =>
                sendQuestion(
                  `Walk me step-by-step through the equation on page ${currentPageObj?.pageNumber} and explain why each term matters.`
                )
              }
              className="px-3 py-1.5 rounded border border-border-default bg-surface hover:bg-surface-secondary text-[12px] font-label font-medium text-text-primary transition-colors"
            >
              Explain equation
            </button>
            <button
              type="button"
              onClick={() =>
                sendQuestion(
                  `Give me one graduate-level exam question to test my understanding of this page, and wait for my answer.`
                )
              }
              className="px-3 py-1.5 rounded border border-border-default bg-surface hover:bg-surface-secondary text-[12px] font-label font-medium text-text-primary transition-colors"
            >
              Test my understanding
            </button>
          </div>
        </section>

        {/* AI Study Tutor */}
        <section className="lg:col-span-5 bg-surface-primary border border-border-default rounded-lg flex flex-col min-h-[520px] max-h-[680px]">
          <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded bg-golden-yellow text-on-golden flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-title text-[14px] font-semibold text-text-primary">
                  Athenia Study Tutor
                </h3>
                <p className="text-[11px] text-text-secondary">
                  Grounded in {activeDoc.courseCode} · Page {currentPageObj?.pageNumber || 1}
                </p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4 athenia-scroll">
            {messages.length === 0 ? (
              <div className="my-auto text-center px-4 py-8 flex flex-col items-center gap-2">
                <Sparkles className="w-6 h-6 text-champagne-gold" />
                <p className="font-title text-[14px] font-semibold text-text-primary">
                  Ask anything about {activeDoc.title}
                </p>
                <p className="text-[13px] text-text-secondary max-w-xs">
                  Use a quick action on the left or ask a specific question about proofs, stability conditions, or definitions.
                </p>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col gap-1 ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[92%] rounded-lg px-4 py-3 text-[13px] leading-[20px] ${
                      msg.role === 'user'
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface border border-border-default text-text-primary'
                    }`}
                  >
                    {msg.role === 'assistant' ? (
                      <div className="prose prose-sm max-w-none prose-p:my-1.5 prose-ul:my-1.5 prose-li:my-0.5 prose-code:font-mono prose-code:text-[12px] prose-code:bg-surface-secondary prose-code:px-1 prose-code:py-0.5 prose-code:rounded">
                        <Markdown>{msg.content}</Markdown>
                      </div>
                    ) : (
                      <p>{msg.content}</p>
                    )}
                  </div>
                  <span className="text-[11px] text-text-muted px-1">
                    {msg.role === 'user' ? 'Clara' : 'Athenia'} · {msg.timestamp}
                  </span>
                </div>
              ))
            )}

            {isLoading && (
              <div className="flex items-center gap-2 text-[13px] text-text-secondary bg-surface border border-border-default rounded-lg px-4 py-3 w-fit">
                <Loader2 className="w-4 h-4 animate-spin text-champagne-gold" />
                <span>Analyzing page {currentPageObj?.pageNumber || 1}...</span>
              </div>
            )}

            {errorMsg && (
              <div className="flex items-start gap-2 text-[12px] text-error bg-error-bg border border-error/20 rounded-lg px-3.5 py-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(question);
            }}
            className="p-4 border-t border-border-subtle flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about a theorem, proof step, or intuition..."
              className="flex-1 px-3.5 py-2 rounded bg-surface-secondary border border-border-subtle text-[13px] text-text-primary placeholder:text-text-secondary focus:outline-none focus:bg-surface-primary focus:border-primary"
            />
            <button
              type="submit"
              disabled={!question.trim() || isLoading}
              className="inline-flex items-center justify-center w-9 h-9 rounded bg-golden-yellow text-on-golden hover:bg-champagne-gold disabled:opacity-45 disabled:pointer-events-none transition-colors shrink-0"
              aria-label="Send question"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
