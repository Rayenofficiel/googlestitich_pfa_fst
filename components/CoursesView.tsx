'use client';

import React, { useMemo, useState } from 'react';
import { BookOpen, FileText, Search, Sparkles, Upload } from 'lucide-react';
import type { Course, StudyDocument } from '@/lib/athenia-data';

interface CoursesViewProps {
  courses: Course[];
  documents: StudyDocument[];
  selectedCourseId: string | 'all';
  onSelectCourse: (courseId: string | 'all') => void;
  onOpenUploadModal: () => void;
  onOpenDocumentInWorkspace: (docId: string, page?: number) => void;
  onGenerateQuizForTopic: (courseId: string, topic: string) => void;
}

export default function CoursesView({
  courses,
  documents,
  selectedCourseId,
  onSelectCourse,
  onOpenUploadModal,
  onOpenDocumentInWorkspace,
  onGenerateQuizForTopic,
}: CoursesViewProps) {
  const [docSearch, setDocSearch] = useState('');

  const filteredCourses = useMemo(
    () =>
      selectedCourseId === 'all'
        ? courses
        : courses.filter((c) => c.id === selectedCourseId),
    [courses, selectedCourseId]
  );

  const filteredDocuments = useMemo(() => {
    const q = docSearch.trim().toLowerCase();
    return documents.filter((doc) => {
      const matchesCourse =
        selectedCourseId === 'all' || doc.courseId === selectedCourseId;
      const matchesQuery =
        !q ||
        doc.filename.toLowerCase().includes(q) ||
        doc.title.toLowerCase().includes(q) ||
        doc.courseCode.toLowerCase().includes(q);
      return matchesCourse && matchesQuery;
    });
  }, [documents, selectedCourseId, docSearch]);

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-[24px] leading-[32px] tracking-[-0.02em] font-semibold text-text-primary">
            My Courses &amp; Document Library
          </h1>
          <p className="font-body text-[14px] leading-[22px] text-text-secondary mt-1">
            Browse enrolled Fall Semester courses, inspect topic mastery, and open indexed PDFs in the workspace.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenUploadModal}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded bg-golden-yellow text-on-golden hover:bg-champagne-gold transition-colors duration-150 whitespace-nowrap shrink-0"
        >
          <Upload className="w-4 h-4" />
          <span className="font-label text-[14px] font-medium">Upload PDF</span>
        </button>
      </section>

      {/* Course Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-surface-secondary border border-border-default rounded-lg w-fit">
        <button
          type="button"
          onClick={() => onSelectCourse('all')}
          className={`px-3 py-1.5 rounded text-[12px] font-label font-medium transition-colors whitespace-nowrap ${
            selectedCourseId === 'all'
              ? 'bg-surface-primary text-text-primary shadow-xs'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          All Courses ({courses.length})
        </button>
        {courses.map((course) => (
          <button
            key={course.id}
            type="button"
            onClick={() => onSelectCourse(course.id)}
            className={`px-3 py-1.5 rounded text-[12px] font-label font-medium transition-colors whitespace-nowrap ${
              selectedCourseId === course.id
                ? 'bg-surface-primary text-text-primary shadow-xs'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            {course.code}
          </button>
        ))}
      </div>

      {/* Course Detail Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredCourses.map((course) => {
          const barColor =
            course.tone === 'golden'
              ? 'bg-golden-yellow'
              : course.tone === 'warning'
              ? 'bg-warning'
              : 'bg-success';

          return (
            <div
              key={course.id}
              className="bg-surface-primary border border-border-default rounded-lg p-6 flex flex-col gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[12px] font-medium text-text-secondary">
                    {course.code} · {course.instructor}
                  </span>
                  <h2 className="font-title text-[16px] font-semibold text-text-primary mt-0.5">
                    {course.title}
                  </h2>
                </div>
                <span className="font-mono text-[14px] font-medium text-text-primary tabular-nums">
                  {course.mastery}%
                </span>
              </div>

              <div className="w-full h-1.5 rounded-full bg-surface-secondary overflow-hidden">
                <div
                  className={`h-full rounded-full ${barColor}`}
                  style={{ width: `${course.mastery}%` }}
                />
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <span className="font-label text-[12px] font-medium text-text-secondary">
                  Key Concepts ({course.conceptsMastered}/{course.conceptsTotal} mastered)
                </span>
                <div className="divide-y divide-border-subtle border border-border-subtle rounded">
                  {course.keyTopics.map((topic) => (
                    <div
                      key={topic.name}
                      className="px-3 py-2 flex items-center justify-between gap-3 text-[13px]"
                    >
                      <span className="text-text-primary truncate">{topic.name}</span>
                      <div className="flex items-center gap-3 shrink-0">
                        <span
                          className={`font-mono text-[12px] tabular-nums ${
                            topic.mastery < 60
                              ? 'text-error'
                              : topic.mastery < 75
                              ? 'text-warning'
                              : 'text-success'
                          }`}
                        >
                          {topic.mastery}%
                        </span>
                        <button
                          type="button"
                          onClick={() => onGenerateQuizForTopic(course.id, topic.name)}
                          className="text-[12px] font-label font-medium text-text-secondary hover:text-text-primary hover:underline whitespace-nowrap"
                        >
                          Quiz
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Document Library Table */}
      <section className="bg-surface-primary border border-border-default rounded-lg p-6 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-text-secondary" />
            <h2 className="font-headline text-[16px] font-semibold text-text-primary">
              Indexed Course Documents ({filteredDocuments.length})
            </h2>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={docSearch}
              onChange={(e) => setDocSearch(e.target.value)}
              placeholder="Filter documents..."
              className="w-full pl-9 pr-3 py-1.5 rounded bg-surface-secondary border border-border-subtle text-[13px] text-text-primary placeholder:text-text-secondary focus:outline-none focus:bg-surface-primary focus:border-primary"
            />
          </div>
        </div>

        {filteredDocuments.length === 0 ? (
          <div className="py-10 text-center flex flex-col items-center gap-2">
            <p className="text-[14px] text-text-secondary">
              No PDFs match your current filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setDocSearch('');
                onSelectCourse('all');
              }}
              className="text-[13px] font-label font-medium text-text-primary underline"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border-subtle">
                  <th className="pb-3 font-label text-[12px] font-medium text-text-secondary">
                    Document
                  </th>
                  <th className="pb-3 font-label text-[12px] font-medium text-text-secondary">
                    Course
                  </th>
                  <th className="pb-3 font-label text-[12px] font-medium text-text-secondary">
                    Progress
                  </th>
                  <th className="pb-3 font-label text-[12px] font-medium text-text-secondary">
                    Status
                  </th>
                  <th className="pb-3 font-label text-[12px] font-medium text-text-secondary text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {filteredDocuments.map((doc) => (
                  <tr key={doc.id} className="hover:bg-surface/60 transition-colors">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2.5">
                        <FileText className="w-4 h-4 text-text-secondary shrink-0" />
                        <div className="min-w-0">
                          <p className="font-title text-[14px] font-semibold text-text-primary truncate">
                            {doc.title}
                          </p>
                          <p className="font-mono text-[11px] text-text-muted truncate">
                            {doc.filename}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4 font-mono text-[12px] font-medium text-text-secondary whitespace-nowrap">
                      {doc.courseCode}
                    </td>
                    <td className="py-3 pr-4 font-mono text-[12px] text-text-secondary tabular-nums whitespace-nowrap">
                      Page {doc.currentPage} / {doc.totalPages}
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">
                      {doc.status === 'Ready' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-success-bg text-success font-label text-[12px] font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-success" />
                          Ready
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-warning-bg text-warning font-label text-[12px] font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-warning" />
                          Indexing
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpenDocumentInWorkspace(doc.id, doc.currentPage)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface-secondary hover:bg-selected-bg border border-border-default text-[12px] font-label font-medium text-text-primary transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-champagne-gold" />
                        <span>Open in Workspace</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
