import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans-ui',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono-ui',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Athenia — Student Learning Dashboard',
  description:
    'AI-assisted academic workspace, course library, targeted quizzes, and personalized study planner for university students.',
  openGraph: {
    title: 'Athenia — Student Learning Dashboard',
    description:
      'AI-assisted academic workspace, course library, targeted quizzes, and personalized study planner for university students.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Athenia — Student Learning Dashboard',
    description:
      'AI-assisted academic workspace, course library, targeted quizzes, and personalized study planner for university students.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-surface text-on-surface font-body antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
