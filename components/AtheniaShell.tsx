'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Bell,
  CalendarCheck,
  Check,
  CheckSquare,
  ChevronsUpDown,
  FileText,
  FolderOpen,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Search,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  Course,
  NavSection,
  NotificationItem,
  QuizItem,
  StudentProfile,
  StudyDocument,
} from '@/lib/athenia-data';

interface AtheniaShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  profile: StudentProfile;
  courses: Course[];
  documents: StudyDocument[];
  quizzes: QuizItem[];
  notifications: NotificationItem[];
  onMarkAllNotificationsRead: () => void;
  onSelectNotification: (notif: NotificationItem) => void;
  onOpenDocumentInWorkspace: (docId: string) => void;
  onOpenCourse: (courseId: string) => void;
  onOpenQuiz: (quizId: string) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'courses', label: 'My Courses', icon: FolderOpen },
  { id: 'workspace', label: 'AI Study Workspace', icon: Sparkles },
  { id: 'quiz', label: 'Quiz Center', icon: CheckSquare },
  { id: 'analytics', label: 'Learning Analytics', icon: BarChart3 },
  { id: 'study-plan', label: 'Study Plan', icon: CalendarCheck },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: 'Dashboard',
  courses: 'My Courses',
  workspace: 'AI Study Workspace',
  quiz: 'Quiz Center',
  analytics: 'Learning Analytics',
  'study-plan': 'Study Plan',
  settings: 'Settings',
};

export default function AtheniaShell({
  activeSection,
  onNavigate,
  profile,
  courses,
  documents,
  quizzes,
  notifications,
  onMarkAllNotificationsRead,
  onSelectNotification,
  onOpenDocumentInWorkspace,
  onOpenCourse,
  onOpenQuiz,
  children,
}: AtheniaShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const notifContainerRef = useRef<HTMLDivElement>(null);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchOpen(false);
      }
      if (
        notifContainerRef.current &&
        !notifContainerRef.current.contains(e.target as Node)
      ) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return {
        courses: courses.slice(0, 2),
        documents: documents.slice(0, 3),
        quizzes: quizzes.slice(0, 2),
      };
    }
    return {
      courses: courses.filter(
        (c) =>
          c.code.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.keyTopics.some((t) => t.name.toLowerCase().includes(q))
      ),
      documents: documents.filter(
        (d) =>
          d.filename.toLowerCase().includes(q) ||
          d.title.toLowerCase().includes(q) ||
          d.courseCode.toLowerCase().includes(q)
      ),
      quizzes: quizzes.filter(
        (qz) =>
          qz.title.toLowerCase().includes(q) ||
          qz.courseCode.toLowerCase().includes(q)
      ),
    };
  }, [searchQuery, courses, documents, quizzes]);

  const hasAnyResults =
    searchResults.courses.length > 0 ||
    searchResults.documents.length > 0 ||
    searchResults.quizzes.length > 0;

  const handleNavClick = (section: NavSection) => {
    onNavigate(section);
    setMobileMenuOpen(false);
  };

  const renderSidebarBody = () => (
    <>
      <div>
        <div className="h-14 px-4 flex items-center justify-between border-b border-sidebar-border">
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-golden-yellow rounded"
          >
            <div className="w-7 h-7 rounded bg-golden-yellow text-on-golden flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4" />
            </div>
            <span className="font-title text-[15px] leading-[22px] tracking-[-0.01em] font-semibold text-on-primary whitespace-nowrap">
              Athenia
            </span>
          </button>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded text-sidebar-muted hover:text-on-primary hover:bg-sidebar-hover"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav aria-label="Primary" className="px-3 py-4 flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-left transition-colors duration-150 whitespace-nowrap ${
                  isActive
                    ? 'bg-sidebar-active text-on-primary'
                    : 'text-sidebar-text hover:bg-sidebar-hover hover:text-on-primary'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-golden-yellow' : ''
                  }`}
                />
                <span className="font-label text-[14px] leading-[20px] font-medium truncate">
                  {item.label}
                </span>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-golden-yellow ml-auto shrink-0" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-3 border-t border-sidebar-border">
        <button
          type="button"
          onClick={() => handleNavClick('settings')}
          className="w-full flex items-center gap-2.5 px-2 py-2 rounded hover:bg-sidebar-hover transition-colors duration-150 text-left"
        >
          <div className="w-8 h-8 rounded bg-graphite text-golden-yellow flex items-center justify-center shrink-0">
            <span className="font-label text-[12px] leading-[16px] font-medium">
              {profile.initials}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-label text-[12px] leading-[16px] font-medium text-on-primary truncate">
              {profile.name}
            </p>
            <p className="font-label text-[11px] leading-[14px] font-medium text-sidebar-muted truncate">
              {profile.program}
            </p>
          </div>
          <ChevronsUpDown className="w-4 h-4 text-sidebar-muted shrink-0" />
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-surface text-on-surface">
      {/* Persistent Desktop Dark Sidebar */}
      <aside className="w-60 shrink-0 min-h-screen bg-sidebar-bg border-r border-sidebar-border hidden lg:flex flex-col justify-between sticky top-0 h-screen">
        {renderSidebarBody()}
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-rich-black/50 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] bg-sidebar-bg border-r border-sidebar-border flex flex-col justify-between min-h-screen">
            {renderSidebarBody()}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Navigation Bar */}
        <header className="h-14 bg-surface-primary border-b border-border-default px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-border-default text-text-primary hover:bg-surface-secondary transition-colors"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="font-title text-[15px] leading-[22px] tracking-[-0.01em] font-semibold text-text-primary truncate">
              {SECTION_TITLES[activeSection]}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Global Search */}
            <div ref={searchContainerRef} className="relative hidden md:flex items-center w-64 lg:w-72">
              <Search className="w-4 h-4 text-text-muted absolute left-3 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search courses, PDFs, concepts..."
                className="w-full pl-9 pr-11 py-1.5 rounded bg-surface-secondary border border-border-subtle text-[13px] leading-[20px] text-text-primary placeholder:text-text-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus:bg-surface-primary focus:border-primary"
              />
              <span className="font-mono text-[12px] leading-[16px] font-medium text-text-secondary absolute right-2.5 pointer-events-none">
                ⌘K
              </span>

              {searchOpen && (
                <div className="absolute top-full left-0 right-0 mt-1.5 bg-surface-primary border border-border-default rounded-lg shadow-lg z-40 overflow-hidden">
                  <div className="px-3 py-2 border-b border-border-subtle flex items-center justify-between">
                    <span className="font-label text-[11px] font-medium text-text-secondary">
                      {searchQuery.trim() ? 'Matching resources' : 'Quick jump'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSearchOpen(false)}
                      className="text-[11px] font-label text-text-muted hover:text-text-primary"
                    >
                      Esc
                    </button>
                  </div>

                  {!hasAnyResults ? (
                    <div className="p-4 text-center text-[13px] text-text-secondary">
                      No courses, PDFs, or quizzes matched &ldquo;{searchQuery}&rdquo;.
                    </div>
                  ) : (
                    <div className="max-h-80 overflow-y-auto divide-y divide-border-subtle">
                      {searchResults.documents.length > 0 && (
                        <div className="p-2">
                          <p className="px-2 py-1 font-label text-[11px] font-medium text-text-muted">
                            Documents
                          </p>
                          {searchResults.documents.map((doc) => (
                            <button
                              key={doc.id}
                              type="button"
                              onClick={() => {
                                onOpenDocumentInWorkspace(doc.id);
                                setSearchOpen(false);
                              }}
                              className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded hover:bg-surface-secondary text-left"
                            >
                              <FileText className="w-3.5 h-3.5 text-text-secondary shrink-0" />
                              <span className="text-[13px] text-text-primary truncate flex-1">
                                {doc.title}
                              </span>
                              <span className="font-mono text-[11px] text-text-secondary shrink-0">
                                {doc.courseCode}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      {searchResults.courses.length > 0 && (
                        <div className="p-2">
                          <p className="px-2 py-1 font-label text-[11px] font-medium text-text-muted">
                            Courses
                          </p>
                          {searchResults.courses.map((course) => (
                            <button
                              key={course.id}
                              type="button"
                              onClick={() => {
                                onOpenCourse(course.id);
                                setSearchOpen(false);
                              }}
                              className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded hover:bg-surface-secondary text-left"
                            >
                              <span className="text-[13px] text-text-primary truncate">
                                {course.title}
                              </span>
                              <span className="font-mono text-[11px] text-text-secondary shrink-0">
                                {course.code}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      {searchResults.quizzes.length > 0 && (
                        <div className="p-2">
                          <p className="px-2 py-1 font-label text-[11px] font-medium text-text-muted">
                            Quizzes
                          </p>
                          {searchResults.quizzes.map((quiz) => (
                            <button
                              key={quiz.id}
                              type="button"
                              onClick={() => {
                                onOpenQuiz(quiz.id);
                                setSearchOpen(false);
                              }}
                              className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded hover:bg-surface-secondary text-left"
                            >
                              <span className="text-[13px] text-text-primary truncate">
                                {quiz.title}
                              </span>
                              <span className="font-mono text-[11px] text-text-secondary shrink-0">
                                {quiz.courseCode}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Notifications Bell */}
            <div ref={notifContainerRef} className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative inline-flex items-center justify-center w-8 h-8 rounded border border-border-default bg-surface-primary text-text-secondary hover:text-text-primary hover:bg-surface-secondary transition-colors duration-150"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="w-2 h-2 rounded-full bg-golden-yellow absolute top-1.5 right-1.5" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-1.5 w-80 bg-surface-primary border border-border-default rounded-lg shadow-lg z-40 overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-border-subtle flex items-center justify-between">
                    <span className="font-title text-[13px] font-semibold text-text-primary">
                      Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={onMarkAllNotificationsRead}
                      className="inline-flex items-center gap-1 text-[12px] font-label text-text-secondary hover:text-text-primary"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Mark all read</span>
                    </button>
                  </div>
                  <div className="divide-y divide-border-subtle max-h-72 overflow-y-auto">
                    {notifications.map((notif) => (
                      <button
                        key={notif.id}
                        type="button"
                        onClick={() => {
                          onSelectNotification(notif);
                          setNotifOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-surface-secondary transition-colors ${
                          notif.read ? 'opacity-75' : 'bg-golden-tint/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-title text-[13px] font-semibold text-text-primary">
                            {notif.title}
                          </span>
                          <span className="font-mono text-[11px] text-text-muted shrink-0">
                            {notif.time}
                          </span>
                        </div>
                        <p className="text-[12px] text-text-secondary mt-0.5 leading-relaxed">
                          {notif.detail}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar */}
            <button
              type="button"
              onClick={() => handleNavClick('settings')}
              aria-label={`${profile.name} profile`}
              className="w-8 h-8 rounded bg-primary text-on-primary flex items-center justify-center hover:bg-graphite transition-colors shrink-0"
            >
              <span className="font-label text-[12px] leading-[16px] font-medium">
                {profile.initials}
              </span>
            </button>
          </div>
        </header>

        {/* Main Workspace Content */}
        <main className="flex-1 p-5 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
