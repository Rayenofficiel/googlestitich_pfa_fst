'use client';

import React, { useState } from 'react';
import { ArrowRight, FileText, Sparkles, Upload } from 'lucide-react';
import type {
  Course,
  NavSection,
  StudentProfile,
  StudyDocument,
  WeeklyDayActivity,
} from '@/lib/athenia-data';

interface DashboardViewProps {
  profile: StudentProfile;
  courses: Course[];
  documents: StudyDocument[];
  weeklyActivity: WeeklyDayActivity[];
  overallMastery: number;
  weeklyMinutesTotal: number;
  conceptsMasteredTotal: number;
  conceptsTotal: number;
  quizzesCompletedCount: number;
  quizzesAverageScore: number;
  onNavigate: (section: NavSection) => void;
  onOpenUploadModal: () => void;
  onOpenDocumentInWorkspace: (docId: string, page?: number) => void;
  onOpenCourse: (courseId: string) => void;
  onOpenQuiz: (quizId: string) => void;
}

export default function DashboardView({
  profile,
  courses,
  documents,
  weeklyActivity,
  overallMastery,
  weeklyMinutesTotal,
  conceptsMasteredTotal,
  conceptsTotal,
  quizzesCompletedCount,
  quizzesAverageScore,
  onNavigate,
  onOpenUploadModal,
  onOpenDocumentInWorkspace,
  onOpenCourse,
  onOpenQuiz,
}: DashboardViewProps) {
  const [hoveredDayIdx, setHoveredDayIdx] = useState<number | null>(null);

  const continueDoc = documents[0];
  const recentDocs = documents.slice(0, 4);
  const readyPdfCount = documents.filter((d) => d.status === 'Ready').length + 36;
  const formattedWeeklyHours = `${Math.floor(weeklyMinutesTotal / 60)}h ${
    weeklyMinutesTotal % 60
  }m`;
  const conceptsPercent =
    conceptsTotal > 0 ? Math.round((conceptsMasteredTotal / conceptsTotal) * 100) : 0;

  return (
    <div className="flex flex-col gap-8">
      {/* Welcome & Primary Action */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-[24px] leading-[32px] tracking-[-0.02em] font-semibold text-text-primary">
            Welcome back, {profile.firstName}
          </h1>
          <p className="font-body text-[14px] leading-[22px] text-text-secondary mt-1">
            {profile.semester} · {courses.length} active courses, {readyPdfCount} indexed PDFs, and 2 priority concepts for review.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenUploadModal}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded bg-surface-primary border border-border-default text-text-primary hover:bg-surface-secondary transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <Upload className="w-4 h-4" />
            <span className="font-label text-[14px] leading-[20px] font-medium">
              Upload PDF
            </span>
          </button>
          <button
            type="button"
            onClick={() =>
              onOpenDocumentInWorkspace(continueDoc?.id || 'doc-lec08', continueDoc?.currentPage)
            }
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded bg-golden-yellow text-on-golden hover:bg-champagne-gold transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span className="font-label text-[14px] leading-[20px] font-medium">
              Open Study Workspace
            </span>
          </button>
        </div>
      </section>

      {/* Learning Overview Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-primary border border-border-default rounded-lg p-5 flex flex-col gap-1">
          <span className="font-label text-[12px] leading-[16px] font-medium text-text-secondary">
            Overall Mastery
          </span>
          <div className="flex items-baseline justify-between mt-1 gap-2">
            <span className="font-headline text-[24px] leading-[32px] tracking-[-0.02em] font-semibold text-text-primary tabular-nums">
              {overallMastery.toFixed(1)}%
            </span>
            <span className="font-label text-[12px] leading-[16px] font-medium text-success tabular-nums">
              +4.2% this week
            </span>
          </div>
        </div>

        <div className="bg-surface-primary border border-border-default rounded-lg p-5 flex flex-col gap-1">
          <span className="font-label text-[12px] leading-[16px] font-medium text-text-secondary">
            Weekly Study Time
          </span>
          <div className="flex items-baseline justify-between mt-1 gap-2">
            <span className="font-headline text-[24px] leading-[32px] tracking-[-0.02em] font-semibold text-text-primary tabular-nums">
              {formattedWeeklyHours}
            </span>
            <span className="font-label text-[12px] leading-[16px] font-medium text-text-secondary tabular-nums">
              Goal: {profile.weeklyGoalHours}h
            </span>
          </div>
        </div>

        <div className="bg-surface-primary border border-border-default rounded-lg p-5 flex flex-col gap-1">
          <span className="font-label text-[12px] leading-[16px] font-medium text-text-secondary">
            Concepts Mastered
          </span>
          <div className="flex items-baseline justify-between mt-1 gap-2">
            <span className="font-headline text-[24px] leading-[32px] tracking-[-0.02em] font-semibold text-text-primary tabular-nums">
              {conceptsMasteredTotal} / {conceptsTotal}
            </span>
            <span className="font-label text-[12px] leading-[16px] font-medium text-text-secondary tabular-nums">
              {conceptsPercent}%
            </span>
          </div>
        </div>

        <div className="bg-surface-primary border border-border-default rounded-lg p-5 flex flex-col gap-1">
          <span className="font-label text-[12px] leading-[16px] font-medium text-text-secondary">
            Quizzes Completed
          </span>
          <div className="flex items-baseline justify-between mt-1 gap-2">
            <span className="font-headline text-[24px] leading-[32px] tracking-[-0.02em] font-semibold text-text-primary tabular-nums">
              {quizzesCompletedCount}
            </span>
            <span className="font-label text-[12px] leading-[16px] font-medium text-text-secondary tabular-nums">
              Avg {quizzesAverageScore}%
            </span>
          </div>
        </div>
      </section>

      {/* Continue Learning + Recommended Next Activities */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left 2 Columns: Continue Learning & Enrolled Courses */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Continue Learning Spotlight */}
          {continueDoc && (
            <div className="bg-surface-primary border border-border-default rounded-lg p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-golden-yellow shrink-0" />
                  <h2 className="font-headline text-[16px] leading-[24px] tracking-[-0.01em] font-semibold text-text-primary">
                    Continue Learning
                  </h2>
                </div>
                <span className="font-mono text-[12px] leading-[16px] font-medium text-text-secondary tabular-nums">
                  {continueDoc.courseCode} · Page {continueDoc.currentPage} of{' '}
                  {continueDoc.totalPages}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded bg-selected-bg border border-golden-border">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded bg-surface-primary border border-border-default flex items-center justify-center shrink-0 text-text-primary">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-title text-[15px] leading-[22px] tracking-[-0.01em] font-semibold text-text-primary">
                      {continueDoc.title}
                    </h3>
                    <p className="font-body text-[13px] leading-[20px] text-text-secondary mt-0.5">
                      {continueDoc.lastSessionNote}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onOpenDocumentInWorkspace(continueDoc.id, continueDoc.currentPage)
                  }
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-primary text-on-primary hover:bg-graphite transition-colors duration-150 shrink-0 whitespace-nowrap"
                >
                  <span className="font-label text-[14px] leading-[20px] font-medium">
                    Resume
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Enrolled Courses */}
          <div className="bg-surface-primary border border-border-default rounded-lg p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[16px] leading-[24px] tracking-[-0.01em] font-semibold text-text-primary">
                Enrolled Courses
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('courses')}
                className="text-[12px] leading-[16px] font-label font-medium text-text-secondary hover:text-text-primary"
              >
                View all courses
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {courses.map((course) => {
                const barColor =
                  course.tone === 'golden'
                    ? 'bg-golden-yellow'
                    : course.tone === 'warning'
                    ? 'bg-warning'
                    : 'bg-success';
                const percentColor =
                  course.tone === 'warning'
                    ? 'text-warning'
                    : course.tone === 'success'
                    ? 'text-success'
                    : 'text-text-primary';

                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => onOpenCourse(course.id)}
                    className="p-4 rounded border border-border-default hover:border-graphite transition-colors duration-150 flex flex-col gap-3 text-left"
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="font-mono text-[12px] leading-[16px] font-medium text-text-secondary">
                        {course.code}
                      </span>
                      <span
                        className={`font-mono text-[12px] leading-[16px] font-medium tabular-nums ${percentColor}`}
                      >
                        {course.mastery}%
                      </span>
                    </div>
                    <h3 className="font-title text-[14px] leading-[20px] tracking-[-0.005em] font-semibold text-text-primary">
                      {course.title}
                    </h3>
                    <div className="w-full h-1.5 rounded-full bg-surface-secondary overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barColor}`}
                        style={{ width: `${course.mastery}%` }}
                      />
                    </div>
                    <span className="font-body text-[13px] leading-[20px] text-text-secondary tabular-nums">
                      {course.pdfCount} PDFs · {course.conceptsMastered}/
                      {course.conceptsTotal} concepts
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Weekly Study Activity & Recommended Next */}
        <div className="flex flex-col gap-6">
          {/* Weekly Study Activity */}
          <div className="bg-surface-primary border border-border-default rounded-lg p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[16px] leading-[24px] tracking-[-0.01em] font-semibold text-text-primary">
                Weekly Activity
              </h2>
              <span className="font-mono text-[12px] leading-[16px] font-medium text-text-secondary tabular-nums">
                {hoveredDayIdx !== null
                  ? `${weeklyActivity[hoveredDayIdx].dayFull} · ${weeklyActivity[hoveredDayIdx].hours.toFixed(1)}h`
                  : '14.3h'}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2 items-end h-28 pt-4">
              {weeklyActivity.map((day, idx) => {
                const bgClass =
                  day.highlight === 'golden'
                    ? 'bg-golden-yellow'
                    : day.highlight === 'primary'
                    ? 'bg-primary'
                    : 'bg-surface-secondary hover:bg-border-default';
                const labelClass = day.highlight
                  ? 'text-text-primary'
                  : 'text-text-secondary';

                return (
                  <div
                    key={`${day.dayFull}-${idx}`}
                    onMouseEnter={() => setHoveredDayIdx(idx)}
                    onMouseLeave={() => setHoveredDayIdx(null)}
                    className="flex flex-col items-center gap-1.5 h-full justify-end cursor-default"
                  >
                    <div
                      className={`w-full rounded-sm transition-colors duration-150 ${bgClass}`}
                      style={{ height: `${day.percent}%` }}
                      title={`${day.dayFull}: ${day.hours}h`}
                    />
                    <span
                      className={`font-label text-[11px] leading-[14px] font-medium ${labelClass}`}
                    >
                      {day.dayShort}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recommended Next Activities */}
          <div className="bg-surface-primary border border-border-default rounded-lg p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[16px] leading-[24px] tracking-[-0.01em] font-semibold text-text-primary">
                Recommended Next
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('study-plan')}
                className="text-[12px] leading-[16px] font-label font-medium text-text-secondary hover:text-text-primary"
              >
                Study plan
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <div className="p-3.5 rounded border border-border-default flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-label text-[12px] leading-[16px] font-medium text-error bg-error-bg px-2 py-0.5 rounded-full">
                    High Priority
                  </span>
                  <span className="font-mono text-[12px] leading-[16px] font-medium text-text-secondary tabular-nums">
                    15 min
                  </span>
                </div>
                <h3 className="font-title text-[14px] leading-[20px] font-semibold text-text-primary">
                  Revise Conjugate Priors
                </h3>
                <p className="font-body text-[13px] leading-[20px] text-text-secondary">
                  Low mastery (48%) across 5 quiz observations.
                </p>
                <button
                  type="button"
                  onClick={() => onOpenQuiz('quiz-conjugate-priors')}
                  className="inline-flex items-center gap-1.5 text-[12px] leading-[16px] font-label font-medium text-text-primary hover:underline mt-1 text-left"
                >
                  <span>Take targeted 5-question quiz</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-3.5 rounded border border-border-default flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-label text-[12px] leading-[16px] font-medium text-warning bg-warning-bg px-2 py-0.5 rounded-full">
                    Medium
                  </span>
                  <span className="font-mono text-[12px] leading-[16px] font-medium text-text-secondary tabular-nums">
                    20 min
                  </span>
                </div>
                <h3 className="font-title text-[14px] leading-[20px] font-semibold text-text-primary">
                  Summarize Vanishing Gradients
                </h3>
                <p className="font-body text-[13px] leading-[20px] text-text-secondary">
                  Pages 18–24 of Lecture 08 remain unread.
                </p>
                <button
                  type="button"
                  onClick={() => onOpenDocumentInWorkspace('doc-lec08', 18)}
                  className="inline-flex items-center gap-1.5 text-[12px] leading-[16px] font-label font-medium text-text-primary hover:underline mt-1 text-left"
                >
                  <span>Open in AI Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Documents */}
      <section className="bg-surface-primary border border-border-default rounded-lg p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-[16px] leading-[24px] tracking-[-0.01em] font-semibold text-text-primary">
            Recent Documents
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('courses')}
            className="text-[12px] leading-[16px] font-label font-medium text-text-secondary hover:text-text-primary"
          >
            Document library
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-subtle">
                <th className="pb-3 font-label text-[12px] leading-[16px] font-medium text-text-secondary">
                  Document
                </th>
                <th className="pb-3 font-label text-[12px] leading-[16px] font-medium text-text-secondary">
                  Course
                </th>
                <th className="pb-3 font-label text-[12px] leading-[16px] font-medium text-text-secondary">
                  Status
                </th>
                <th className="pb-3 font-label text-[12px] leading-[16px] font-medium text-text-secondary">
                  Last Opened
                </th>
                <th className="pb-3 font-label text-[12px] leading-[16px] font-medium text-text-secondary text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {recentDocs.map((doc) => (
                <tr key={doc.id} className="hover:bg-surface/60 transition-colors">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-4 h-4 text-text-secondary shrink-0" />
                      <span className="font-title text-[14px] leading-[20px] font-semibold text-text-primary">
                        {doc.filename}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 font-mono text-[12px] leading-[16px] font-medium text-text-secondary whitespace-nowrap">
                    {doc.courseCode}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    {doc.status === 'Ready' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-success-bg text-success font-label text-[12px] leading-[16px] font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-success" />
                        Ready
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-warning-bg text-warning font-label text-[12px] leading-[16px] font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-warning" />
                        Indexing
                      </span>
                    )}
                  </td>
                  <td className="py-3 pr-4 font-body text-[13px] leading-[20px] text-text-secondary whitespace-nowrap">
                    {doc.lastOpened}
                  </td>
                  <td className="py-3 text-right whitespace-nowrap">
                    {doc.status === 'Ready' ? (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenDocumentInWorkspace(doc.id, doc.currentPage)
                        }
                        className="font-label text-[12px] leading-[16px] font-medium text-text-primary hover:underline"
                      >
                        Study
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenDocumentInWorkspace(doc.id, doc.currentPage)
                        }
                        className="font-label text-[12px] leading-[16px] font-medium text-text-secondary hover:text-text-primary"
                      >
                        Processing
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
