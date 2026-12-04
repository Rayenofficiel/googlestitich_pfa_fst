'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { Course, QuizItem } from '@/lib/athenia-data';

interface QuizCenterViewProps {
  courses: Course[];
  quizzes: QuizItem[];
  activeQuizId: string | null;
  onSelectQuiz: (quizId: string | null) => void;
  onCompleteQuiz: (quizId: string, scorePercent: number) => void;
  onAddGeneratedQuiz: (quiz: QuizItem) => void;
}

export default function QuizCenterView({
  courses,
  quizzes,
  activeQuizId,
  onSelectQuiz,
  onCompleteQuiz,
  onAddGeneratedQuiz,
}: QuizCenterViewProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submittedCurrent, setSubmittedCurrent] = useState(false);
  const [finishedQuiz, setFinishedQuiz] = useState(false);

  // Custom AI quiz builder state
  const [genCourseId, setGenCourseId] = useState(courses[0]?.id || 'cs-229');
  const [genTopic, setGenTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  const activeQuiz = useMemo(
    () => quizzes.find((q) => q.id === activeQuizId) || null,
    [quizzes, activeQuizId]
  );

  const startQuiz = (quizId: string) => {
    onSelectQuiz(quizId);
    setQuestionIndex(0);
    setSelectedAnswers({});
    setSubmittedCurrent(false);
    setFinishedQuiz(false);
  };

  const handleGenerateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!genTopic.trim() || isGenerating) return;

    const course = courses.find((c) => c.id === genCourseId) || courses[0];
    setIsGenerating(true);
    setGenError(null);

    try {
      const res = await fetch('/api/quiz-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseCode: course.code,
          courseTitle: course.title,
          topic: genTopic.trim(),
          questionCount: 5,
        }),
      });
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.questions)) {
        throw new Error(data.error || 'Could not generate quiz.');
      }

      const newQuiz: QuizItem = {
        id: `quiz-${Date.now()}`,
        title: data.title || genTopic.trim(),
        courseId: course.id,
        courseCode: course.code,
        priority: 'Medium',
        estimatedMinutes: 10,
        masteryBefore: course.mastery,
        completed: false,
        questions: data.questions.map(
          (
            q: {
              prompt: string;
              options: string[];
              correctIndex: number;
              explanation: string;
            },
            idx: number
          ) => ({
            id: `gq-${Date.now()}-${idx}`,
            prompt: q.prompt,
            options: q.options,
            correctIndex: q.correctIndex,
            explanation: q.explanation,
          })
        ),
      };

      onAddGeneratedQuiz(newQuiz);
      setGenTopic('');
      startQuiz(newQuiz.id);
    } catch (err: unknown) {
      setGenError(
        err instanceof Error ? err.message : 'Quiz generation failed.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  // Active Quiz Runner View
  if (activeQuiz) {
    const currentQ = activeQuiz.questions[questionIndex];
    const selectedOpt = selectedAnswers[currentQ?.id || ''];
    const totalQ = activeQuiz.questions.length;

    const correctCount = activeQuiz.questions.reduce((acc, q) => {
      return acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0);
    }, 0);
    const finalScore = Math.round((correctCount / totalQ) * 100);

    if (finishedQuiz) {
      return (
        <div className="max-w-2xl mx-auto bg-surface-primary border border-border-default rounded-lg p-8 flex flex-col gap-6">
          <div className="flex items-center justify-between border-b border-border-subtle pb-4">
            <div>
              <span className="font-mono text-[12px] text-text-secondary">
                {activeQuiz.courseCode} · Assessment Complete
              </span>
              <h2 className="font-headline text-[22px] font-semibold text-text-primary mt-1">
                {activeQuiz.title}
              </h2>
            </div>
            <div className="text-right">
              <span className="font-headline text-[30px] font-semibold text-text-primary tabular-nums">
                {finalScore}%
              </span>
              <p className="text-[12px] text-text-secondary tabular-nums">
                {correctCount} of {totalQ} correct
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {activeQuiz.questions.map((q, idx) => {
              const isCorrect = selectedAnswers[q.id] === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className="p-4 rounded border border-border-default flex flex-col gap-1.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-title text-[13px] font-semibold text-text-primary">
                      {idx + 1}. {q.prompt}
                    </p>
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-error shrink-0 mt-0.5" />
                    )}
                  </div>
                  <p className="text-[12px] text-text-secondary">
                    Correct answer: <span className="font-medium text-text-primary">{q.options[q.correctIndex]}</span>
                  </p>
                  <p className="text-[12px] text-text-secondary leading-relaxed">
                    {q.explanation}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => startQuiz(activeQuiz.id)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded border border-border-default text-[13px] font-label font-medium text-text-primary hover:bg-surface-secondary"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retake Quiz</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectQuiz(null)}
              className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-graphite text-[13px] font-label font-medium"
            >
              Back to Quiz Center
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-2xl mx-auto flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => onSelectQuiz(null)}
            className="text-[13px] font-label font-medium text-text-secondary hover:text-text-primary"
          >
            ← Back to all quizzes
          </button>
          <span className="font-mono text-[12px] text-text-secondary tabular-nums">
            Question {questionIndex + 1} of {totalQ}
          </span>
        </div>

        <div className="bg-surface-primary border border-border-default rounded-lg p-6 flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[12px] text-text-secondary">
                {activeQuiz.courseCode} · {activeQuiz.title}
              </span>
              <span className="font-mono text-[12px] text-text-secondary tabular-nums">
                {Math.round(((questionIndex + 1) / totalQ) * 100)}%
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-surface-secondary overflow-hidden">
              <div
                className="h-full bg-golden-yellow rounded-full transition-all duration-200"
                style={{ width: `${((questionIndex + 1) / totalQ) * 100}%` }}
              />
            </div>
          </div>

          <h2 className="font-headline text-[18px] leading-[26px] font-semibold text-text-primary">
            {currentQ.prompt}
          </h2>

          <div className="flex flex-col gap-2.5">
            {currentQ.options.map((opt, optIdx) => {
              const isSelected = selectedOpt === optIdx;
              const isCorrect = optIdx === currentQ.correctIndex;

              let styleClass =
                'border-border-default bg-surface-primary hover:border-graphite text-text-primary';
              if (submittedCurrent) {
                if (isCorrect) {
                  styleClass =
                    'border-success bg-success-bg text-text-primary';
                } else if (isSelected && !isCorrect) {
                  styleClass = 'border-error bg-error-bg text-text-primary';
                }
              } else if (isSelected) {
                styleClass =
                  'border-golden-border bg-selected-bg text-text-primary';
              }

              return (
                <button
                  key={optIdx}
                  type="button"
                  disabled={submittedCurrent}
                  onClick={() =>
                    setSelectedAnswers((prev) => ({
                      ...prev,
                      [currentQ.id]: optIdx,
                    }))
                  }
                  className={`w-full text-left px-4 py-3 rounded border transition-colors flex items-center justify-between gap-3 ${styleClass}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[12px] text-text-secondary w-5">
                      {String.fromCharCode(65 + optIdx)}.
                    </span>
                    <span className="text-[14px]">{opt}</span>
                  </div>
                  {submittedCurrent && isCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                  )}
                  {submittedCurrent && isSelected && !isCorrect && (
                    <XCircle className="w-4 h-4 text-error shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {submittedCurrent && (
            <div className="p-4 rounded bg-surface border border-border-default">
              <p className="font-label text-[12px] font-semibold text-text-primary">
                {selectedOpt === currentQ.correctIndex
                  ? 'Correct'
                  : 'Concept Note'}
              </p>
              <p className="text-[13px] text-text-secondary mt-1 leading-relaxed">
                {currentQ.explanation}
              </p>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            {!submittedCurrent ? (
              <button
                type="button"
                disabled={selectedOpt === undefined}
                onClick={() => setSubmittedCurrent(true)}
                className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-graphite disabled:opacity-40 disabled:pointer-events-none text-[13px] font-label font-medium"
              >
                Check Answer
              </button>
            ) : questionIndex < totalQ - 1 ? (
              <button
                type="button"
                onClick={() => {
                  setQuestionIndex((i) => i + 1);
                  setSubmittedCurrent(false);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-golden-yellow text-on-golden hover:bg-champagne-gold text-[13px] font-label font-medium"
              >
                <span>Next Question</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setFinishedQuiz(true);
                  onCompleteQuiz(activeQuiz.id, finalScore);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-golden-yellow text-on-golden hover:bg-champagne-gold text-[13px] font-label font-medium"
              >
                <span>Finish &amp; Record Score</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-headline text-[24px] leading-[32px] tracking-[-0.02em] font-semibold text-text-primary">
          Quiz Center
        </h1>
        <p className="font-body text-[14px] leading-[22px] text-text-secondary mt-1">
          Targeted mastery checks and AI-generated practice quizzes calibrated to your enrolled courses.
        </p>
      </div>

      {/* Generate Custom Quiz */}
      <section className="bg-surface-primary border border-border-default rounded-lg p-6 flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-champagne-gold" />
          <h2 className="font-headline text-[16px] font-semibold text-text-primary">
            Generate Targeted Practice Quiz
          </h2>
        </div>

        <form
          onSubmit={handleGenerateQuiz}
          className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
        >
          <div className="md:col-span-4 flex flex-col gap-1.5">
            <label className="font-label text-[12px] font-medium text-text-secondary">
              Course
            </label>
            <select
              value={genCourseId}
              onChange={(e) => setGenCourseId(e.target.value)}
              className="px-3 py-2 rounded border border-border-default bg-surface-primary text-[13px] text-text-primary focus:outline-none focus:border-primary"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.title}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-5 flex flex-col gap-1.5">
            <label className="font-label text-[12px] font-medium text-text-secondary">
              Concept or Lecture Topic
            </label>
            <input
              type="text"
              value={genTopic}
              onChange={(e) => setGenTopic(e.target.value)}
              placeholder="e.g., Variational Inference ELBO or Lagrange Duality"
              className="px-3 py-2 rounded border border-border-default bg-surface-primary text-[13px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary"
            />
          </div>
          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={!genTopic.trim() || isGenerating}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-golden-yellow text-on-golden hover:bg-champagne-gold disabled:opacity-45 disabled:pointer-events-none text-[13px] font-label font-medium transition-colors"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Create 5-Q Quiz</span>
                </>
              )}
            </button>
          </div>
        </form>

        {genError && (
          <div className="flex items-start gap-2 text-[12px] text-error bg-error-bg px-3.5 py-2.5 rounded">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{genError}</span>
          </div>
        )}
      </section>

      {/* Quiz Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {quizzes.map((quiz) => (
          <div
            key={quiz.id}
            className="bg-surface-primary border border-border-default rounded-lg p-5 flex flex-col justify-between gap-4"
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[12px] font-medium text-text-secondary">
                  {quiz.courseCode}
                </span>
                {quiz.priority === 'High Priority' ? (
                  <span className="font-label text-[12px] font-medium text-error bg-error-bg px-2 py-0.5 rounded-full">
                    High Priority
                  </span>
                ) : quiz.completed ? (
                  <span className="font-label text-[12px] font-medium text-success bg-success-bg px-2 py-0.5 rounded-full tabular-nums">
                    Score: {quiz.lastScore}%
                  </span>
                ) : (
                  <span className="font-label text-[12px] font-medium text-warning bg-warning-bg px-2 py-0.5 rounded-full">
                    {quiz.priority || 'Practice'}
                  </span>
                )}
              </div>

              <h3 className="font-title text-[15px] font-semibold text-text-primary">
                {quiz.title}
              </h3>
              <p className="text-[13px] text-text-secondary tabular-nums">
                {quiz.questions.length} questions · ~{quiz.estimatedMinutes} min
              </p>
            </div>

            <button
              type="button"
              onClick={() => startQuiz(quiz.id)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-primary text-on-primary hover:bg-graphite text-[13px] font-label font-medium transition-colors"
            >
              <span>{quiz.completed ? 'Retake Quiz' : 'Start Quiz'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}
