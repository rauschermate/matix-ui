import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'matix/ui — High-Performance React Components',
  description: 'Zero-runtime component library built on Base UI and StyleX.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
