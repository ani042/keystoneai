import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Keystone AI - Structured Decision Making',
  description: 'Plan → Pressure Test → Execute. A structured AI decision-making tool.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-green-500`}>{children}</body>
    </html>
  );
}
