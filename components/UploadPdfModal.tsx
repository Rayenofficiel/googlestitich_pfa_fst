'use client';

import React, { useState } from 'react';
import { FileText, Upload, X } from 'lucide-react';
import type { Course, StudyDocument } from '@/lib/athenia-data';

interface UploadPdfModalProps {
  open: boolean;
  courses: Course[];
  onClose: () => void;
  onAddDocument: (doc: StudyDocument) => void;
}

export default function UploadPdfModal({
  open,
  courses,
  onClose,
  onAddDocument,
}: UploadPdfModalProps) {
  const [selectedCourseId, setSelectedCourseId] = useState(
    courses[0]?.id || 'cs-229'
  );
  const [title, setTitle] = useState('');
  const [filename, setFilename] = useState('');
  const [notesExcerpt, setNotesExcerpt] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFilename(file.name);
    if (!title) {
      setTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));
    }

    if (
      file.type.startsWith('text/') ||
      file.name.endsWith('.md') ||
      file.name.endsWith('.txt')
    ) {
      try {
        const text = await file.text();
        setNotesExcerpt(text.slice(0, 2200));
      } catch {
        // Ignore read error for binary/unsupported text decoding
      }
    }
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Please provide a document title or choose a file.');
      return;
    }

    const course =
      courses.find((c) => c.id === selectedCourseId) || courses[0];
    const cleanFilename =
      filename.trim() ||
      `${trimmedTitle.replace(/[^a-zA-Z0-9]+/g, '_')}.pdf`;

    const paragraphs = notesExcerpt
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    const newDoc: StudyDocument = {
      id: `doc-${Date.now()}`,
      filename: cleanFilename.endsWith('.pdf') ? cleanFilename : `${cleanFilename}.pdf`,
      title: trimmedTitle,
      courseId: course.id,
      courseCode: course.code,
      status: 'Indexing',
      lastOpened: 'Just now',
      currentPage: 1,
      totalPages: Math.max(8, paragraphs.length * 3 || 14),
      lastSessionNote: 'Uploaded to Athenia · Indexing concepts',
      pages: [
        {
          pageNumber: 1,
          heading: `1.1 ${trimmedTitle}`,
          body:
            paragraphs.length > 0
              ? paragraphs
              : [
                  `Indexed study material for ${course.code} (${course.title}). Use the Athenia AI Study Tutor on the right to summarize key definitions, check derivations, or generate practice questions.`,
                ],
          keyTakeaway: `Uploaded to ${course.code} library and ready for interactive Q&A with Athenia.`,
        },
      ],
    };

    onAddDocument(newDoc);
    setTitle('');
    setFilename('');
    setNotesExcerpt('');
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-rich-black/50 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-lg bg-surface-primary border border-border-default rounded-lg shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border-subtle flex items-center justify-between">
          <div>
            <h2 className="font-headline text-[16px] font-semibold text-text-primary">
              Upload Course PDF
            </h2>
            <p className="text-[12px] text-text-secondary mt-0.5">
              Add lecture slides, textbook chapters, or notes for AI indexing.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="w-8 h-8 rounded flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-surface-secondary"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
          <label className="flex flex-col items-center justify-center gap-2 p-5 rounded-lg border border-dashed border-border-default bg-surface hover:border-graphite cursor-pointer transition-colors">
            <div className="w-9 h-9 rounded bg-golden-tint border border-golden-border text-on-golden flex items-center justify-center">
              <Upload className="w-4 h-4" />
            </div>
            <div className="text-center">
              <p className="font-label text-[13px] font-medium text-text-primary">
                {filename ? filename : 'Select PDF, Markdown, or TXT file'}
              </p>
              <p className="text-[12px] text-text-secondary mt-0.5">
                Text-based files automatically populate the study reader
              </p>
            </div>
            <input
              type="file"
              accept=".pdf,.txt,.md"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-label text-[12px] font-medium text-text-secondary">
                Course
              </label>
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="px-3 py-2 rounded border border-border-default bg-surface-primary text-[13px] text-text-primary focus:outline-none focus:border-primary"
              >
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.code} — {course.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-[12px] font-medium text-text-secondary">
                Document Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Lecture 09: Regularization"
                className="px-3 py-2 rounded border border-border-default bg-surface-primary text-[13px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-label text-[12px] font-medium text-text-secondary">
              Notes or Excerpt (optional — enables grounded AI tutoring)
            </label>
            <textarea
              rows={4}
              value={notesExcerpt}
              onChange={(e) => setNotesExcerpt(e.target.value)}
              placeholder="Paste theorem statements, lecture summary, or definitions..."
              className="px-3 py-2 rounded border border-border-default bg-surface-primary text-[13px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary resize-none"
            />
          </div>

          {error && (
            <p className="text-[12px] text-error bg-error-bg px-3 py-2 rounded">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-border-default text-[13px] font-label font-medium text-text-primary hover:bg-surface-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-golden-yellow text-on-golden hover:bg-champagne-gold text-[13px] font-label font-medium"
            >
              <FileText className="w-4 h-4" />
              <span>Add &amp; Index Document</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
