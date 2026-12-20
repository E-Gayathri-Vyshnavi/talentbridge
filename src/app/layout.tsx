import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'TalentBridge | Direct-to-Employer Hiring Portal',
  description: 'Search verified jobs and track your hiring pipeline in real time with zero resume black holes.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased bg-[#f8f9fa] text-slate-900">
        {children}
      </body>
    </html>
  );
}