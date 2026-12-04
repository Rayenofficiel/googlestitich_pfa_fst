'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Plus,
  Save,
} from 'lucide-react';
import type {
  Course,
  QuizItem,
  StudentProfile,
  StudyPlanItem,
  WeeklyDayActivity,
} from '@/lib/athenia-data';

/* -------------------------------------------------------------------------- */
/* Learning Analytics View                                                    */
/* -------------------------------------------------------------------------- */

interface AnalyticsViewProps {
  courses: Course[];
  quizzes: QuizItem[];
  weeklyActivity: WeeklyDayActivity[];
  weeklyGoalHours: number;
}

export function LearningAnalyticsView({
  courses,
  quizzes,
  weeklyActivity,
  weeklyGoalHours,
}: AnalyticsViewProps) {
  const [courseFilter, setCourseFilter] = useState<string>('all');

  const filteredCourses = useMemo(
    () =>
      courseFilter === 'all'
        ? courses
        : courses.filter((c) => c.id === courseFilter),
    [courses, courseFilter]
  );

  const totalHours = weeklyActivity.reduce((s, d) => s + d.hours, 0);

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-[24px] leading-[32px] tracking-[-0.02em] font-semibold text-text-primary">
            Learning Analytics
          </h1>
          <p className="font-body text-[14px] leading-[22px] text-text-secondary mt-1">
            Track weekly study hours, concept mastery progression, and diagnostic quiz outcomes.
          </p>
        </div>

        <select
          aria-label="Filter analytics by course"
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="px-3 py-2 rounded border border-border-default bg-surface-primary text-[13px] font-label text-text-primary focus:outline-none focus:border-primary w-fit"
        >
          <option value="all">All Enrolled Courses</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} — {c.title}
            </option>
          ))}
        </select>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Study Breakdown */}
        <div className="lg:col-span-2 bg-surface-primary border border-border-default rounded-lg p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-[16px] font-semibold text-text-primary">
              Daily Study Hours
            </h2>
            <span className="font-mono text-[12px] text-text-secondary tabular-nums">
              {totalHours.toFixed(1)}h / {weeklyGoalHours}h target
            </span>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
            {weeklyActivity.map((day, idx) => (
              <div
                key={`${day.dayFull}-${idx}`}
                className="flex flex-col items-center gap-2 h-full justify-end"
              >
                <span className="font-mono text-[11px] text-text-secondary tabular-nums">
                  {day.hours.toFixed(1)}h
                </span>
                <div
                  className={`w-full rounded-sm ${
                    day.highlight === 'golden'
                      ? 'bg-golden-yellow'
                      : day.highlight === 'primary'
                      ? 'bg-primary'
                      : 'bg-surface-secondary'
                  }`}
                  style={{ height: `${day.percent}%` }}
                />
                <span className="font-label text-[12px] font-medium text-text-secondary">
                  {day.dayShort}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Hours by Course */}
        <div className="bg-surface-primary border border-border-default rounded-lg p-6 flex flex-col gap-4">
          <h2 className="font-headline text-[16px] font-semibold text-text-primary">
            Time by Course
          </h2>
          <div className="flex flex-col gap-4">
            {courses.map((c) => {
              const pct = Math.round((c.weeklyHours / totalHours) * 100);
              return (
                <div key={c.id} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-mono text-[12px] text-text-primary">
                      {c.code}
                    </span>
                    <span className="font-mono text-[12px] text-text-secondary tabular-nums">
                      {c.weeklyHours.toFixed(1)}h ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-surface-secondary overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        c.tone === 'golden'
                          ? 'bg-golden-yellow'
                          : c.tone === 'warning'
                          ? 'bg-warning'
                          : 'bg-success'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Concept Mastery Matrix */}
      <section className="bg-surface-primary border border-border-default rounded-lg p-6 flex flex-col gap-4">
        <h2 className="font-headline text-[16px] font-semibold text-text-primary">
          Concept Mastery Breakdown
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-subtle">
                <th className="pb-3 font-label text-[12px] font-medium text-text-secondary">
                  Course
                </th>
                <th className="pb-3 font-label text-[12px] font-medium text-text-secondary">
                  Concept
                </th>
                <th className="pb-3 font-label text-[12px] font-medium text-text-secondary">
                  Mastery
                </th>
                <th className="pb-3 font-label text-[12px] font-medium text-text-secondary text-right">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {filteredCourses.flatMap((course) =>
                course.keyTopics.map((topic) => (
                  <tr key={`${course.id}-${topic.name}`}>
                    <td className="py-3 pr-4 font-mono text-[12px] text-text-secondary whitespace-nowrap">
                      {course.code}
                    </td>
                    <td className="py-3 pr-4 text-[13px] font-medium text-text-primary">
                      {topic.name}
                    </td>
                    <td className="py-3 pr-4 font-mono text-[12px] tabular-nums text-text-primary">
                      {topic.mastery}%
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      {topic.mastery >= 80 ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-success-bg text-success font-label text-[12px] font-medium">
                          Strong
                        </span>
                      ) : topic.mastery >= 65 ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-warning-bg text-warning font-label text-[12px] font-medium">
                          Developing
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-error-bg text-error font-label text-[12px] font-medium">
                          Needs Review
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Completed Quiz Summary */}
      <section className="bg-surface-primary border border-border-default rounded-lg p-6 flex flex-col gap-3">
        <h2 className="font-headline text-[16px] font-semibold text-text-primary">
          Recent Diagnostic Quizzes
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {quizzes.map((q) => (
            <div
              key={q.id}
              className="p-4 rounded border border-border-default flex flex-col gap-1"
            >
              <span className="font-mono text-[11px] text-text-secondary">
                {q.courseCode}
              </span>
              <p className="font-title text-[14px] font-semibold text-text-primary">
                {q.title}
              </p>
              <p className="font-mono text-[12px] text-text-secondary tabular-nums mt-1">
                {q.completed ? `Recorded: ${q.lastScore}%` : 'Pending attempt'}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Study Plan View                                                            */
/* -------------------------------------------------------------------------- */

interface StudyPlanViewProps {
  courses: Course[];
  items: StudyPlanItem[];
  onToggleComplete: (id: string) => void;
  onAddItem: (item: StudyPlanItem) => void;
  onLaunchTask: (item: StudyPlanItem) => void;
}

export function StudyPlanView({
  courses,
  items,
  onToggleComplete,
  onAddItem,
  onLaunchTask,
}: StudyPlanViewProps) {
  const [filterPriority, setFilterPriority] = useState<'all' | 'pending' | 'completed'>('all');
  const [newTitle, setNewTitle] = useState('');
  const [newCourseCode, setNewCourseCode] = useState(courses[0]?.code || 'CS 229');
  const [newDay, setNewDay] = useState('Today');
  const [newDuration, setNewDuration] = useState(25);

  const visibleItems = useMemo(() => {
    return items.filter((item) => {
      if (filterPriority === 'pending') return !item.completed;
      if (filterPriority === 'completed') return item.completed;
      return true;
    });
  }, [items, filterPriority]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddItem({
      id: `plan-${Date.now()}`,
      title: newTitle.trim(),
      subtitle: 'Custom scheduled study session.',
      courseCode: newCourseCode,
      dayLabel: newDay,
      timeSlot: '18:00 – 18:25',
      durationMinutes: Number(newDuration) || 25,
      priority: 'Medium',
      completed: false,
      targetSection: 'workspace',
    });
    setNewTitle('');
  };

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-[24px] leading-[32px] tracking-[-0.02em] font-semibold text-text-primary">
            Personalized Study Plan
          </h1>
          <p className="font-body text-[14px] leading-[22px] text-text-secondary mt-1">
            Prioritized review sessions sequenced around quiz gaps and unread lecture pages.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-surface-secondary border border-border-default rounded-lg w-fit">
          {(['all', 'pending', 'completed'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterPriority(tab)}
              className={`px-3 py-1.5 rounded text-[12px] font-label font-medium capitalize transition-colors ${
                filterPriority === tab
                  ? 'bg-surface-primary text-text-primary shadow-xs'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </section>

      {/* Add Session Form */}
      <form
        onSubmit={handleAdd}
        className="bg-surface-primary border border-border-default rounded-lg p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
      >
        <div className="md:col-span-5 flex flex-col gap-1.5">
          <label className="font-label text-[12px] font-medium text-text-secondary">
            New Study Block
          </label>
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="e.g., Review KKT complementary slackness proof"
            className="px-3 py-2 rounded border border-border-default bg-surface-primary text-[13px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary"
          />
        </div>
        <div className="md:col-span-2 flex flex-col gap-1.5">
          <label className="font-label text-[12px] font-medium text-text-secondary">
            Course
          </label>
          <select
            value={newCourseCode}
            onChange={(e) => setNewCourseCode(e.target.value)}
            className="px-3 py-2 rounded border border-border-default bg-surface-primary text-[13px] text-text-primary focus:outline-none focus:border-primary"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.code}>
                {c.code}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2 flex flex-col gap-1.5">
          <label className="font-label text-[12px] font-medium text-text-secondary">
            Day
          </label>
          <select
            value={newDay}
            onChange={(e) => setNewDay(e.target.value)}
            className="px-3 py-2 rounded border border-border-default bg-surface-primary text-[13px] text-text-primary focus:outline-none focus:border-primary"
          >
            <option value="Today">Today</option>
            <option value="Tomorrow">Tomorrow</option>
            <option value="Friday">Friday</option>
            <option value="Saturday">Saturday</option>
          </select>
        </div>
        <div className="md:col-span-1 flex flex-col gap-1.5">
          <label className="font-label text-[12px] font-medium text-text-secondary">
            Min
          </label>
          <input
            type="number"
            min={5}
            max={180}
            value={newDuration}
            onChange={(e) => setNewDuration(Number(e.target.value))}
            className="px-2.5 py-2 rounded border border-border-default bg-surface-primary text-[13px] text-text-primary tabular-nums focus:outline-none focus:border-primary"
          />
        </div>
        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={!newTitle.trim()}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded bg-golden-yellow text-on-golden hover:bg-champagne-gold disabled:opacity-45 text-[13px] font-label font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Block</span>
          </button>
        </div>
      </form>

      {/* Schedule List */}
      <section className="flex flex-col gap-3">
        {visibleItems.map((item) => (
          <div
            key={item.id}
            className={`bg-surface-primary border border-border-default rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              item.completed ? 'opacity-70' : ''
            }`}
          >
            <div className="flex items-start gap-3.5">
              <button
                type="button"
                aria-label={item.completed ? 'Mark incomplete' : 'Mark complete'}
                onClick={() => onToggleComplete(item.id)}
                className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                  item.completed
                    ? 'bg-success border-success text-white'
                    : 'border-border-default hover:border-graphite bg-surface-primary'
                }`}
              >
                {item.completed && <Check className="w-3.5 h-3.5" />}
              </button>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[12px] text-text-secondary">
                    {item.courseCode}
                  </span>
                  <span aria-hidden="true" className="text-text-muted">·</span>
                  <span className="inline-flex items-center gap-1 text-[12px] text-text-secondary">
                    <Calendar className="w-3.5 h-3.5" />
                    {item.dayLabel} ({item.timeSlot})
                  </span>
                  <span aria-hidden="true" className="text-text-muted">·</span>
                  <span className="inline-flex items-center gap-1 font-mono text-[12px] text-text-secondary tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    {item.durationMinutes} min
                  </span>
                </div>
                <h3
                  className={`font-title text-[15px] font-semibold mt-1 ${
                    item.completed
                      ? 'line-through text-text-secondary'
                      : 'text-text-primary'
                  }`}
                >
                  {item.title}
                </h3>
                <p className="text-[13px] text-text-secondary mt-0.5">
                  {item.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {item.priority === 'High Priority' && (
                <span className="font-label text-[12px] font-medium text-error bg-error-bg px-2.5 py-0.5 rounded-full">
                  High Priority
                </span>
              )}
              <button
                type="button"
                onClick={() => onLaunchTask(item)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded border border-border-default hover:bg-surface-secondary text-[12px] font-label font-medium text-text-primary whitespace-nowrap"
              >
                <span>Open</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Settings & Profile View                                                    */
/* -------------------------------------------------------------------------- */

interface SettingsViewProps {
  profile: StudentProfile;
  onSaveProfile: (updated: StudentProfile) => void;
}

export function SettingsView({ profile, onSaveProfile }: SettingsViewProps) {
  const [draft, setDraft] = useState<StudentProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parts = draft.name.trim().split(/\s+/);
    const firstName = parts[0] || draft.firstName;
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : firstName.slice(0, 2).toUpperCase();

    onSaveProfile({
      ...draft,
      firstName,
      initials,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="max-w-2xl flex flex-col gap-6">
      <div>
        <h1 className="font-headline text-[24px] leading-[32px] tracking-[-0.02em] font-semibold text-text-primary">
          Student Profile &amp; Preferences
        </h1>
        <p className="font-body text-[14px] leading-[22px] text-text-secondary mt-1">
          Configure academic details, weekly study targets, and AI workspace preferences.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-primary border border-border-default rounded-lg p-6 flex flex-col gap-5"
      >
        <div className="flex items-center gap-4 pb-4 border-b border-border-subtle">
          <div className="w-12 h-12 rounded bg-primary text-golden-yellow flex items-center justify-center font-title text-[16px] font-semibold">
            {draft.initials}
          </div>
          <div>
            <p className="font-title text-[15px] font-semibold text-text-primary">
              {draft.name}
            </p>
            <p className="text-[13px] text-text-secondary">
              {draft.program} · {draft.semester}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="font-label text-[12px] font-medium text-text-secondary">
              Full Name
            </label>
            <input
              type="text"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className="px-3 py-2 rounded border border-border-default bg-surface-primary text-[13px] text-text-primary focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-label text-[12px] font-medium text-text-secondary">
              Degree Program
            </label>
            <input
              type="text"
              value={draft.program}
              onChange={(e) => setDraft({ ...draft, program: e.target.value })}
              className="px-3 py-2 rounded border border-border-default bg-surface-primary text-[13px] text-text-primary focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-label text-[12px] font-medium text-text-secondary">
              Academic Email
            </label>
            <input
              type="email"
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="px-3 py-2 rounded border border-border-default bg-surface-primary text-[13px] text-text-primary focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-label text-[12px] font-medium text-text-secondary">
              Weekly Study Goal (hours)
            </label>
            <input
              type="number"
              min={4}
              max={60}
              value={draft.weeklyGoalHours}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  weeklyGoalHours: Math.max(4, Number(e.target.value) || 16),
                })
              }
              className="px-3 py-2 rounded border border-border-default bg-surface-primary text-[13px] text-text-primary tabular-nums focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-2 border-t border-border-subtle">
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="font-label text-[13px] font-medium text-text-primary">
                Priority Concept Reminders
              </p>
              <p className="text-[12px] text-text-secondary">
                Surface notifications when quiz mastery drops below 60%.
              </p>
            </div>
            <input
              type="checkbox"
              checked={draft.studyReminderEnabled}
              onChange={(e) =>
                setDraft({ ...draft, studyReminderEnabled: e.target.checked })
              }
              className="w-4 h-4 accent-[#111214]"
            />
          </label>
        </div>

        <div className="flex items-center justify-between pt-2">
          {savedNotice ? (
            <span className="text-[13px] font-label font-medium text-success">
              Preferences saved.
            </span>
          ) : (
            <span />
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary hover:bg-graphite text-[13px] font-label font-medium transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>Save Changes</span>
          </button>
        </div>
      </form>
    </div>
  );
}
